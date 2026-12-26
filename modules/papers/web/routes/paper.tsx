import { useState } from "react";
import { useLoaderData } from "react-router";
import type { PaperDetailResponse } from "../../contracts.ts";
import { cachedPage, loadOr404, pageHeaders } from "../../../../apps/web/app/lib/api.server.ts";
import { pageReuse } from "../../../../apps/web/app/lib/page-reuse.ts";
import { pageMeta } from "../../../../apps/web/app/lib/seo.ts";
import { L, useT } from "../../../../apps/web/app/lib/i18n.ts";
import { PhoneBar } from "../../../../apps/web/app/components/shell/PhoneBar.tsx";
import type { Screen } from "../../../../apps/web/app/components/shell/screens.ts";

export const handle: Screen = { tab: "papers", name: L("论文详情", "Paper") };
export { pageHeaders as headers };
export const { clientLoader, shouldRevalidate } = pageReuse<typeof loader>();

export async function loader({ params, request }: { params: { id?: string }; request: Request }) {
  const upstream = new Headers();
  const data = await loadOr404<PaperDetailResponse>(`/api/papers/${encodeURIComponent(params.id ?? "")}`, { responseHeaders: upstream, signal: request.signal });
  return cachedPage(60, { data }, upstream);
}

export function meta({ loaderData }: { loaderData?: { data: PaperDetailResponse } | null }) {
  const paper = loaderData?.data.paper;
  const fallbackTitle = L("安全论文", "Security Paper");
  const fallbackDescription = L("SecPulse 安全论文详情与深度解读。", "SecPulse security paper details and deep reading.");
  return pageMeta({
    locale: "zh",
    title: paper?.title ?? fallbackTitle.zh,
    description: paper?.analysis?.oneLine ?? paper?.abstract ?? fallbackDescription.zh,
    path: paper ? `/papers/${paper.id}` : "/papers",
  });
}

function AnalyzeButton({ id, disabled }: { id: string; disabled: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "accepted" | "error">("idle");
  const t = useT();
  async function run() {
    setState("sending");
    try {
      const response = await fetch(`/api/papers/${encodeURIComponent(id)}/analyze`, { method: "POST", headers: { "x-paper-action": "analyze" } });
      if (!response.ok) throw new Error(String(response.status));
      setState("accepted");
    } catch { setState("error"); }
  }
  return <button type="button" onClick={run} disabled={disabled || state === "sending" || state === "accepted"} className="rounded-control bg-accent px-4 py-2 text-ui-label font-semibold text-white disabled:opacity-50">{state === "sending" ? t("正在提交…", "Submitting…") : state === "accepted" ? t("已进入解析队列", "Queued") : state === "error" ? t("提交失败，重试", "Failed, retry") : t("深度解析 PDF", "Deep-read PDF")}</button>;
}

function List({ title, items }: { title: ReturnType<typeof L>; items: string[] }) {
  const t = useT();
  if (!items.length) return null;
  return <section className="mt-7"><h2 className="text-ui-heading font-bold text-ink">{t(title)}</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-ui-body-sm leading-7 text-ink-2">{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul></section>;
}

export default function PaperPage() {
  const { data } = useLoaderData<typeof loader>();
  const paper = data.paper;
  const t = useT();
  const deep = paper.analysis;
  return (
    <div className="pb-14">
      <PhoneBar back={{ to: "/papers", label: L("论文库", "Papers") }} title={t("论文详情", "Paper")} />
      <article className="mx-auto max-w-4xl">
        <header className="pt-3 lg:pt-1">
          <div className="flex flex-wrap gap-2 text-ui-caption"><span className="rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">{paper.kind === "peer_reviewed" ? t("同行评审", "Peer reviewed") : paper.kind === "preprint" ? t("预印本", "Preprint") : t("论文", "Paper")}</span>{paper.selected && <span className="rounded-full bg-hot-soft px-2 py-0.5 font-semibold text-hot">{t("精选", "Selected")}</span>}{paper.analysisStatus === "complete" && <span className="rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">{t("深度解读完成", "Deep read complete")}</span>}</div>
          <h1 className="mt-4 text-ui-title-1 font-bold leading-tight text-ink">{paper.title}</h1>
          {paper.authors.length > 0 && <p className="mt-3 text-ui-label leading-6 text-ink-3">{paper.authors.join(t("、", ", "))}</p>}
          <p className="mt-2 text-ui-caption-lg text-ink-4">{[paper.venue, paper.year, paper.doi && `DOI ${paper.doi}`, paper.arxivId && `arXiv ${paper.arxivId}`, paper.iacrId && `IACR ${paper.iacrId}`].filter(Boolean).join(" · ")}</p>
          <div className="mt-5 flex flex-wrap gap-3"><a href={paper.sourceUrl} target="_blank" rel="noreferrer" className="rounded-control border border-line px-4 py-2 text-ui-label font-semibold text-ink hover:text-accent">{t("原始页面", "Source page")}</a>{paper.pdfUrl && <a href={paper.pdfStatus === "parsed" ? `/api/papers/${paper.id}/pdf` : paper.pdfUrl} target="_blank" rel="noreferrer" className="rounded-control border border-line px-4 py-2 text-ui-label font-semibold text-ink hover:text-accent">{t("阅读 PDF", "Read PDF")}</a>}{paper.codeUrl && <a href={paper.codeUrl} target="_blank" rel="noreferrer" className="rounded-control border border-line px-4 py-2 text-ui-label font-semibold text-ink hover:text-accent">{t("代码", "Code")}</a>}<AnalyzeButton id={paper.id} disabled={!paper.pdfUrl || paper.analysisStatus === "complete"} /></div>
        </header>

        {deep ? <div className="mt-8 rounded-card border border-line bg-surface p-5 sm:p-7"><p className="text-ui-caption font-semibold uppercase tracking-[0.15em] text-accent">Deep Reading</p><p className="mt-3 text-ui-heading leading-8 text-ink">{deep.oneLine}</p><section className="mt-7"><h2 className="text-ui-heading font-bold text-ink">{t("研究问题", "Research question")}</h2><p className="mt-2 text-ui-body-sm leading-7 text-ink-2">{deep.researchQuestion}</p></section><section className="mt-7"><h2 className="text-ui-heading font-bold text-ink">{t("威胁模型", "Threat model")}</h2><p className="mt-2 text-ui-body-sm leading-7 text-ink-2">{deep.threatModel}</p></section><section className="mt-7"><h2 className="text-ui-heading font-bold text-ink">{t("方法", "Method")}</h2><p className="mt-2 text-ui-body-sm leading-7 text-ink-2">{deep.method}</p></section><section className="mt-7"><h2 className="text-ui-heading font-bold text-ink">{t("实验与证据", "Evidence")}</h2><p className="mt-2 text-ui-body-sm leading-7 text-ink-2">{deep.evidence}</p></section><List title={L("关键结果", "Key results")} items={deep.keyResults} /><List title={L("局限性", "Limitations")} items={deep.limitations} /><List title={L("代码、数据与 Artifact", "Code, data and artifacts")} items={deep.artifacts} /><section className="mt-7"><h2 className="text-ui-heading font-bold text-ink">{t("对实际攻防的价值", "Practical security value")}</h2><p className="mt-2 text-ui-body-sm leading-7 text-ink-2">{deep.practitionerValue}</p></section></div> : <section className="mt-8 rounded-card border border-line bg-surface p-5"><h2 className="text-ui-heading font-bold text-ink">{t("摘要", "Abstract")}</h2><p className="mt-3 whitespace-pre-line text-ui-body-sm leading-7 text-ink-2">{paper.abstract ?? t("暂无摘要；可以直接阅读原始页面或 PDF。", "No abstract yet; open the source page or PDF directly.")}</p>{paper.analysisStatus === "running" && <p className="mt-4 text-ui-label text-accent">{t("PDF 正在解析并生成深度解读。", "The PDF is being parsed and analyzed.")}</p>}{paper.error && <p className="mt-4 text-ui-caption text-hot">{t("上次解析未完成：", "The last analysis did not finish: ")}{paper.error}</p>}</section>}

        {paper.pdfStatus === "parsed" && <section className="mt-8"><h2 className="mb-3 text-ui-heading font-bold text-ink">{t("论文全文", "Full paper")}</h2><iframe title={`${paper.title} PDF`} src={`/api/papers/${paper.id}/pdf`} className="h-[78vh] w-full rounded-card border border-line bg-white" sandbox="allow-same-origin" /></section>}
      </article>
    </div>
  );
}
