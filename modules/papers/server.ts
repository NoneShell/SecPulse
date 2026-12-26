import { createReadStream, existsSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { SITE } from "@aihot/site";
import { config } from "@aihot/backend/config";
import { sql } from "@aihot/backend/db";
import { enqueueOn } from "@aihot/backend/jobs/queue";
import { defineQueue, defineServerModule } from "@aihot/backend/modules";
import { notifyPublicCache } from "@aihot/backend/lib/cache-notify";
import { deepReadPaper } from "./deep-read.ts";
import { listPapers, paperDetail, paperMarkdown, paperPdfPath } from "./data.ts";
import { missingPaperArticles, syncPaperArticle } from "./metadata.ts";

interface SyncJob { articleId: string }
interface DeepJob { paperId: string; manual?: boolean }

export const paperSyncQueue = defineQueue<SyncJob>({
  name: "papers.sync",
  options: { policy: "short", retryLimit: 2, retryDelay: 60, expireInSeconds: 300, deleteAfterSeconds: 86_400 },
  worker: { batchSize: 2, pollingIntervalSeconds: 2 },
  run: async (jobs) => {
    const out = [];
    for (const job of jobs) {
      const synced = await syncPaperArticle(job.articleId);
      if (synced?.deepRead) await enqueueOn(paperDeepQueue, { paperId: synced.paperId }, { singletonKey: `auto:${synced.paperId}` });
      out.push({ articleId: job.articleId, paperId: synced?.paperId ?? null });
    }
    if (out.some((item) => item.paperId)) await notifyPublicCache("lists");
    return out;
  },
});

export const paperDeepQueue = defineQueue<DeepJob>({
  name: "papers.deep-read",
  options: { policy: "short", retryLimit: 2, retryDelay: 180, retryBackoff: true, expireInSeconds: 600 },
  worker: { batchSize: 1, pollingIntervalSeconds: 2 },
  run: async (jobs) => {
    const out = [];
    for (const job of jobs) out.push(await deepReadPaper(job.paperId, job.manual === true));
    await notifyPublicCache("lists");
    return out;
  },
});

async function scanPapers(limit = 100): Promise<{ queued: number; deepQueued: number }> {
  const ids = await missingPaperArticles(limit);
  for (const articleId of ids) await enqueueOn(paperSyncQueue, { articleId }, { singletonKey: articleId, priority: -1 });
  const deep = await sql<{ id: string }[]>`
    SELECT id FROM paper_library WHERE selected AND pdf_url IS NOT NULL AND analysis_status IN ('pending', 'failed')
    ORDER BY updated_at DESC LIMIT 20`;
  for (const paper of deep) await enqueueOn(paperDeepQueue, { paperId: paper.id }, { singletonKey: `auto:${paper.id}` });
  return { queued: ids.length, deepQueued: deep.length };
}

function number(value: unknown, min: number, max: number): number | null {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function paperOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(config.siteUrl).origin; } catch { return false; }
}

export const papersServer = defineServerModule({
  name: "papers",
  tables: { paper_library: "core", paper_article_links: "core" },
  models: {
    papers: { label: "论文深度解读", env: "PAPERS_MODEL", purposes: ["paper_deep_read"] },
  },
  queues: [paperSyncQueue, paperDeepQueue],
  start: async () => { await scanPapers(200); },
  schedules: [
    {
      name: "papers.sync",
      cron: "*/15 * * * *",
      missed: "once",
      run: () => scanPapers(100),
      hasWork: (result) => Boolean(result && typeof result === "object" && ((result as { queued?: number }).queued || (result as { deepQueued?: number }).deepQueued)),
    },
  ],
  on: {
    articleChanged: async (change, tx) => {
      const [paper] = await tx`SELECT 1 FROM publications WHERE article_id = ${change.id} AND category = 'papers' LIMIT 1`;
      if (paper) await enqueueOn(paperSyncQueue, { articleId: change.id }, { singletonKey: change.id }, tx);
    },
  },
  http: (app) => {
    app.get("/api/papers", async (req, reply) => {
      const q = req.query as Record<string, string | undefined>;
      const kind = q.kind === "preprint" || q.kind === "peer_reviewed" || q.kind === "unknown" ? q.kind : null;
      const result = await listPapers({
        page: number(q.page, 1, 100) ?? 1,
        q: q.q ?? null,
        kind,
        venue: q.venue ?? null,
        year: number(q.year, 1900, 2200),
        selected: q.selected === "true",
      });
      return reply.header("Cache-Control", "public, max-age=30, s-maxage=60").send(result);
    });
    app.get<{ Params: { id: string } }>("/api/papers/:id", async (req, reply) => {
      const result = await paperDetail(req.params.id);
      if (!result) return reply.code(404).header("Cache-Control", "public, max-age=60").send({ error: "not_found" });
      return reply.header("Cache-Control", "public, max-age=30, s-maxage=60").send(result);
    });
    app.get<{ Params: { id: string } }>("/api/papers/:id/pdf", async (req, reply) => {
      const file = await paperPdfPath(req.params.id);
      if (!file || !file.startsWith(path.join(config.dataDir, "papers", "pdf") + path.sep) || !existsSync(file)) {
        return reply.code(404).header("Cache-Control", "public, max-age=60").send({ error: "not_found" });
      }
      return reply
        .header("Content-Type", "application/pdf")
        .header("Content-Disposition", `inline; filename="${req.params.id}.pdf"`)
        .header("Cache-Control", "private, max-age=3600")
        .header("X-Content-Type-Options", "nosniff")
        .send(createReadStream(file));
    });
    app.post<{ Params: { id: string } }>("/api/papers/:id/analyze", async (req, reply) => {
      if (req.headers["x-paper-action"] !== "analyze" || !paperOriginAllowed(req.headers.origin)) {
        return reply.code(403).header("Cache-Control", "no-store").send({ error: "forbidden" });
      }
      const detail = await paperDetail(req.params.id);
      if (!detail) return reply.code(404).header("Cache-Control", "no-store").send({ error: "not_found" });
      await enqueueOn(paperDeepQueue, { paperId: req.params.id, manual: true }, { singletonKey: `manual:${req.params.id}`, priority: 10 });
      return reply.code(202).header("Cache-Control", "no-store").send({ accepted: true });
    });
    app.get("/feed/papers.xml", async (_req, reply) => {
      const result = await listPapers({ page: 1, selected: true });
      const items = result.items.map((paper) => {
        const link = `${config.siteUrl}/papers/${paper.id}`;
        const description = paper.analysis?.oneLine ?? paper.abstract ?? "暂无深度解读";
        return `<item><title><![CDATA[${paper.title.replace(/]]>/g, "]]]]><![CDATA[>")}]]></title><link>${escapeXml(link)}</link><guid isPermaLink="true">${escapeXml(link)}</guid><description><![CDATA[${description.replace(/]]>/g, "]]]]><![CDATA[>")}]]></description>${paper.publishedAt ? `<pubDate>${new Date(paper.publishedAt).toUTCString()}</pubDate>` : ""}</item>`;
      }).join("");
      const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escapeXml(SITE.name)} — 安全论文精选</title><link>${escapeXml(`${config.siteUrl}/papers`)}</link><description>精选网络安全论文与结构化深度解读</description>${items}</channel></rss>`;
      return reply.type("application/rss+xml; charset=utf-8").header("Cache-Control", "public, max-age=300, s-maxage=600").send(xml);
    });
  },
  agent: {
    abilities: [
      {
        path: "/papers",
        title: "安全论文",
        ask: "最近有哪些值得读的安全论文？",
        answer: async () => (await paperMarkdown()).text,
        etagPrefix: "papers",
        cacheControl: "public, max-age=60, s-maxage=300",
        mcp: {
          tool: "search_papers",
          use: "搜索和阅读网络安全论文",
          description: "搜索 SecPulse 收录的网络安全论文，返回精选论文、会议/年份和深度解读。",
          input: z.object({ q: z.string().max(160).optional(), limit: z.number().int().min(1).max(20).optional() }),
          run: async (args) => {
            const q = typeof args.q === "string" ? args.q : undefined;
            const limit = typeof args.limit === "number" ? args.limit : 10;
            const result = await paperMarkdown(limit, q);
            return { text: result.text, structured: { items: result.items } };
          },
        },
      },
    ],
    pages: [{ ask: "浏览论文库和深度解读", where: "/papers" }],
  },
  llms: () => ({
    pages: ["- /papers：网络安全论文库，含预印本、同行评审标记和深度解读。"],
    api: ["- /api/papers：论文列表；/api/papers/<id>：论文详情；/feed/papers.xml：论文精选 RSS。"],
    pace: ["论文列表每 5 分钟读一次"],
  }),
  sitemap: {
    entries: async () => {
      const result = await listPapers({ page: 1, selected: true });
      return [{ loc: "/papers", changefreq: "daily", priority: 0.8 }, ...result.items.map((paper) => ({ loc: `/papers/${paper.id}`, lastmod: new Date(paper.updatedAt), changefreq: "weekly", priority: 0.7 }))];
    },
  },
  weekly: async () => {
    const [{ selected, deep }] = await sql<{ selected: number; deep: number }[]>`
      SELECT count(*) FILTER (WHERE selected AND updated_at > now() - interval '7 days')::int AS selected,
        count(*) FILTER (WHERE analysis_status = 'complete' AND updated_at > now() - interval '7 days')::int AS deep
      FROM paper_library`;
    return selected || deep ? [`安全论文：本周新增 ${selected} 篇精选，完成 ${deep} 篇深度解读。`] : [];
  },
});
