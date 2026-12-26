import { Form, useLoaderData } from "react-router";
import type { PapersResponse } from "../../contracts.ts";
import { cachedPage, loadOr404, pageHeaders } from "../../../../apps/web/app/lib/api.server.ts";
import { pageReuse } from "../../../../apps/web/app/lib/page-reuse.ts";
import { pageMeta } from "../../../../apps/web/app/lib/seo.ts";
import { L, useT } from "../../../../apps/web/app/lib/i18n.ts";
import { Link } from "../../../../apps/web/app/lib/link.tsx";
import { PhoneBar } from "../../../../apps/web/app/components/shell/PhoneBar.tsx";
import type { Screen } from "../../../../apps/web/app/components/shell/screens.ts";

export const handle: Screen = { tab: "papers", name: L("安全论文", "Papers") };
export { pageHeaders as headers };
export const { clientLoader, shouldRevalidate } = pageReuse<typeof loader>();

function apiPath(url: URL): string {
  const out = new URLSearchParams();
  for (const key of ["page", "q", "kind", "venue", "year", "selected"]) {
    const value = url.searchParams.get(key);
    if (value) out.set(key, value);
  }
  return `/api/papers${out.size ? `?${out}` : ""}`;
}

export async function loader({ request }: { request: Request }) {
  const upstream = new Headers();
  const data = await loadOr404<PapersResponse>(apiPath(new URL(request.url)), { responseHeaders: upstream, signal: request.signal });
  return cachedPage(60, { data }, upstream);
}

export function meta({ loaderData }: { loaderData?: { data: PapersResponse } | null }) {
  const count = loaderData?.data.total ?? 0;
  const title = L("安全论文库", "Security Paper Library");
  const description = L(
    `SecPulse 收录的网络安全论文，共 ${count} 篇：预印本、同行评审论文、PDF 与结构化深度解读。`,
    `${count} cybersecurity papers tracked by SecPulse: preprints, peer-reviewed work, PDFs and structured deep readings.`,
  );
  return pageMeta({
    locale: "zh",
    title: title.zh,
    description: description.zh,
    path: "/papers",
  });
}

function href(page: number, data: PapersResponse) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (data.filters.q) params.set("q", data.filters.q);
  if (data.filters.kind) params.set("kind", data.filters.kind);
  if (data.filters.venue) params.set("venue", data.filters.venue);
  if (data.filters.year) params.set("year", String(data.filters.year));
  if (data.filters.selected) params.set("selected", "true");
  return `/papers${params.size ? `?${params}` : ""}`;
}

export default function PapersPage() {
  const { data } = useLoaderData<typeof loader>();
  const t = useT();
  return (
    <div className="pb-12">
      <PhoneBar title={t("安全论文", "Papers")} />
      <header className="pb-5 pt-3 lg:pt-1">
        <p className="text-ui-caption font-semibold uppercase tracking-[0.16em] text-accent">Paper Library</p>
        <h1 className="mt-2 text-ui-title-1 font-bold text-ink">{t("安全论文库", "Security Paper Library")}</h1>
        <p className="mt-2 max-w-3xl text-ui-body-sm leading-7 text-ink-3">{t("预印本与同行评审论文分开标记；精选论文自动解析 PDF，并给出研究问题、威胁模型、实验、局限和实践价值。", "Preprints and peer-reviewed papers are labeled separately. Selected papers are parsed from PDF into research questions, threat models, evidence, limitations and practical value.")}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {[
            { label: L("收录", "Tracked"), value: data.stats.total },
            { label: L("精选", "Selected"), value: data.stats.selected },
            { label: L("深度解读", "Deep reads"), value: data.stats.deepRead },
            { label: L("预印本", "Preprints"), value: data.stats.preprints },
            { label: L("同行评审", "Peer reviewed"), value: data.stats.peerReviewed },
          ].map(({ label, value }) => <div key={label.zh} className="rounded-tile border border-line bg-surface px-4 py-3"><div className="num text-ui-heading font-bold text-ink">{value}</div><div className="text-ui-caption text-ink-4">{t(label)}</div></div>)}
        </div>
      </header>

      {data.featured.length > 0 && (
        <section className="mb-7" aria-labelledby="papers-weekly">
          <div className="flex items-baseline gap-3">
            <h2 id="papers-weekly" className="text-ui-heading font-bold text-ink">{t("本周论文精选", "Selected this week")}</h2>
            <span className="text-ui-caption text-ink-4">{t("按研究价值与证据强度筛选", "Chosen for research value and evidence")}</span>
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            {data.featured.map((paper) => (
              <Link key={paper.id} to={`/papers/${paper.id}`} className="rounded-tile border border-line bg-surface p-4 transition-colors hover:border-accent">
                <p className="text-ui-caption font-semibold text-accent">{[paper.venue, paper.year].filter(Boolean).join(" · ")}</p>
                <h3 className="mt-2 line-clamp-2 text-ui-body font-bold leading-6 text-ink">{paper.title}</h3>
                <p className="mt-2 line-clamp-2 text-ui-caption-lg leading-5 text-ink-3">{paper.analysis?.oneLine ?? paper.abstract ?? t("等待深度解读", "Deep reading pending")}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Form method="get" className="mb-6 grid gap-2 rounded-card border border-line bg-surface p-3 sm:grid-cols-2 lg:grid-cols-[minmax(160px,1fr)_repeat(4,auto)_auto]">
        <input name="q" defaultValue={data.filters.q ?? ""} placeholder={t("标题、作者或摘要", "Title, author or abstract")} className="h-10 rounded-control border border-line bg-bg px-3 text-ui-label text-ink" />
        <select name="kind" defaultValue={data.filters.kind ?? ""} className="h-10 rounded-control border border-line bg-bg px-3 text-ui-label text-ink"><option value="">{t("全部类型", "All types")}</option><option value="preprint">{t("预印本", "Preprint")}</option><option value="peer_reviewed">{t("同行评审", "Peer reviewed")}</option></select>
        <select name="venue" defaultValue={data.filters.venue ?? ""} className="h-10 max-w-52 rounded-control border border-line bg-bg px-3 text-ui-label text-ink"><option value="">{t("全部会议/来源", "All venues")}</option>{data.venues.map((venue) => <option key={venue} value={venue}>{venue}</option>)}</select>
        <select name="year" defaultValue={data.filters.year ?? ""} className="h-10 rounded-control border border-line bg-bg px-3 text-ui-label text-ink"><option value="">{t("全部年份", "All years")}</option>{data.years.map((year) => <option key={year} value={year}>{year}</option>)}</select>
        <label className="flex h-10 items-center gap-2 px-2 text-ui-label text-ink-2"><input type="checkbox" name="selected" value="true" defaultChecked={data.filters.selected} />{t("只看精选", "Selected only")}</label>
        <button className="h-10 rounded-control bg-accent px-4 text-ui-label font-semibold text-white">{t("筛选", "Filter")}</button>
      </Form>

      {data.items.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {data.items.map((paper) => (
            <article key={paper.id} className="card card-hover flex min-w-0 flex-col p-5">
              <div className="flex flex-wrap items-center gap-2 text-ui-caption">
                <span className={`rounded-full px-2 py-0.5 font-semibold ${paper.kind === "peer_reviewed" ? "bg-accent-soft text-accent" : "bg-well text-ink-3"}`}>{paper.kind === "peer_reviewed" ? t("同行评审", "Peer reviewed") : paper.kind === "preprint" ? t("预印本", "Preprint") : t("论文", "Paper")}</span>
                {paper.selected && <span className="rounded-full bg-hot-soft px-2 py-0.5 font-semibold text-hot">{t("精选", "Selected")}</span>}
                {paper.analysisStatus === "complete" && <span className="rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">{t("深度解读", "Deep read")}</span>}
                <span className="ml-auto text-ink-4">{[paper.venue, paper.year].filter(Boolean).join(" · ")}</span>
              </div>
              <h2 className="mt-3 text-ui-heading font-bold leading-snug text-ink"><Link to={`/papers/${paper.id}`} className="hover:text-accent">{paper.title}</Link></h2>
              {paper.authors.length > 0 && <p className="mt-2 line-clamp-1 text-ui-caption-lg text-ink-4">{paper.authors.slice(0, 5).join(t("、", ", "))}{paper.authors.length > 5 ? t(" 等", " et al.") : ""}</p>}
              <p className="mt-3 line-clamp-3 text-ui-label leading-6 text-ink-3">{paper.analysis?.oneLine ?? paper.abstract ?? t("暂无摘要", "No abstract yet")}</p>
              <div className="mt-auto flex items-center gap-4 pt-4 text-ui-caption text-ink-4"><span>{paper.score === null ? t("未评分", "Not scored") : t(`评分 ${Math.round(paper.score)}`, `Score ${Math.round(paper.score)}`)}</span><span>{paper.pdfStatus === "parsed" ? t("PDF 已解析", "PDF parsed") : paper.pdfUrl ? t("PDF 可用", "PDF available") : t("暂无 PDF", "No PDF")}</span></div>
            </article>
          ))}
        </div>
      ) : <div className="card py-16 text-center text-ui-body text-ink-4">{t("没有符合条件的论文。", "No papers match these filters.")}</div>}

      {data.pageCount > 1 && <nav className="mt-7 flex items-center justify-center gap-4 text-ui-label"><Link to={href(Math.max(1, data.page - 1), data)} className={data.page <= 1 ? "pointer-events-none opacity-40" : "text-accent"}>{t("上一页", "Previous")}</Link><span className="num text-ink-4">{data.page} / {data.pageCount}</span><Link to={href(Math.min(data.pageCount, data.page + 1), data)} className={data.page >= data.pageCount ? "pointer-events-none opacity-40" : "text-accent"}>{t("下一页", "Next")}</Link></nav>}
    </div>
  );
}
