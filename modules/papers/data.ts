import { sql } from "@aihot/backend/db";
import type { PaperDeepAnalysis, PaperDetailResponse, PaperKind, PaperListItem, PapersResponse } from "./contracts.ts";

interface PaperRow {
  id: string;
  title: string;
  authors: unknown;
  abstract: string | null;
  venue: string | null;
  publication_kind: PaperKind;
  published_year: number | null;
  doi: string | null;
  arxiv_id: string | null;
  iacr_id: string | null;
  source_url: string;
  pdf_url: string | null;
  code_url: string | null;
  data_url: string | null;
  artifact_url: string | null;
  selected: boolean;
  score: number | null;
  pdf_status: PaperListItem["pdfStatus"];
  analysis_status: PaperListItem["analysisStatus"];
  analysis: unknown;
  published_at: Date | null;
  updated_at: Date;
  pdf_bytes?: number | null;
  pdf_sha256?: string | null;
  error?: string | null;
}

const PUBLIC_PAPER = sql`EXISTS (
  SELECT 1 FROM paper_article_links pal
  JOIN publications p ON p.article_id = pal.article_id
  JOIN sources s ON s.id = p.source_id
  WHERE pal.paper_id = pl.id AND p.visibility = 'public' AND p.eligible AND s.participation_mode = 'editorial'
)`;

function authors(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "") : [];
}

function analysis(value: unknown): PaperDeepAnalysis | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as PaperDeepAnalysis : null;
}

export function paperItem(row: PaperRow): PaperListItem {
  return {
    id: row.id,
    title: row.title,
    authors: authors(row.authors),
    abstract: row.abstract,
    venue: row.venue,
    kind: row.publication_kind,
    year: row.published_year,
    doi: row.doi,
    arxivId: row.arxiv_id,
    iacrId: row.iacr_id,
    sourceUrl: row.source_url,
    pdfUrl: row.pdf_url,
    codeUrl: row.code_url,
    selected: row.selected,
    score: row.score === null ? null : Number(row.score),
    pdfStatus: row.pdf_status,
    analysisStatus: row.analysis_status,
    analysis: analysis(row.analysis),
    publishedAt: row.published_at?.toISOString() ?? null,
    updatedAt: row.updated_at.toISOString(),
  };
}

export async function listPapers(input: { page?: number; q?: string | null; kind?: PaperKind | null; venue?: string | null; year?: number | null; selected?: boolean }): Promise<PapersResponse> {
  const page = Math.min(Math.max(input.page ?? 1, 1), 100);
  const limit = 24;
  const offset = (page - 1) * limit;
  const q = input.q?.trim().slice(0, 160) || null;
  const like = q ? `%${q}%` : null;
  const kind = input.kind ?? null;
  const venue = input.venue?.trim().slice(0, 160) || null;
  const year = input.year ?? null;
  const selected = input.selected === true;
  const where = sql`${PUBLIC_PAPER}
    AND (${like}::text IS NULL OR pl.title ILIKE ${like} OR pl.abstract ILIKE ${like} OR pl.authors::text ILIKE ${like})
    AND (${kind}::text IS NULL OR pl.publication_kind = ${kind})
    AND (${venue}::text IS NULL OR pl.venue = ${venue})
    AND (${year}::int IS NULL OR pl.published_year = ${year})
    AND (NOT ${selected} OR pl.selected)`;
  const [rows, featuredRows, [{ count }], [stats], venueRows, yearRows] = await Promise.all([
    sql<PaperRow[]>`SELECT pl.* FROM paper_library pl WHERE ${where}
      ORDER BY pl.published_at DESC NULLS LAST, pl.updated_at DESC, pl.id LIMIT ${limit} OFFSET ${offset}`,
    sql<PaperRow[]>`SELECT pl.* FROM paper_library pl WHERE ${PUBLIC_PAPER} AND pl.selected
      AND coalesce(pl.published_at, pl.updated_at) > now() - interval '7 days'
      ORDER BY pl.score DESC NULLS LAST, pl.updated_at DESC LIMIT 6`,
    sql<{ count: number }[]>`SELECT count(*)::int AS count FROM paper_library pl WHERE ${where}`,
    sql<{ total: number; selected: number; deep_read: number; preprints: number; peer_reviewed: number }[]>`
      SELECT count(*)::int AS total,
        count(*) FILTER (WHERE selected)::int AS selected,
        count(*) FILTER (WHERE analysis_status = 'complete')::int AS deep_read,
        count(*) FILTER (WHERE publication_kind = 'preprint')::int AS preprints,
        count(*) FILTER (WHERE publication_kind = 'peer_reviewed')::int AS peer_reviewed
      FROM paper_library pl WHERE ${PUBLIC_PAPER}`,
    sql<{ venue: string }[]>`SELECT DISTINCT venue FROM paper_library pl WHERE ${PUBLIC_PAPER} AND venue IS NOT NULL ORDER BY venue`,
    sql<{ published_year: number }[]>`SELECT DISTINCT published_year FROM paper_library pl WHERE ${PUBLIC_PAPER} AND published_year IS NOT NULL ORDER BY published_year DESC`,
  ]);
  const total = Number(count);
  return {
    items: rows.map(paperItem), featured: featuredRows.map(paperItem), page, pageCount: Math.max(1, Math.ceil(total / limit)), total,
    stats: { total: stats!.total, selected: stats!.selected, deepRead: stats!.deep_read, preprints: stats!.preprints, peerReviewed: stats!.peer_reviewed },
    filters: { q, kind, venue, year, selected },
    venues: venueRows.map((row) => row.venue), years: yearRows.map((row) => row.published_year),
  };
}

export async function paperDetail(id: string): Promise<PaperDetailResponse | null> {
  const [row] = await sql<PaperRow[]>`SELECT pl.* FROM paper_library pl WHERE pl.id = ${id} AND ${PUBLIC_PAPER}`;
  if (!row) return null;
  const links = await sql<{ article_id: string }[]>`SELECT article_id FROM paper_article_links WHERE paper_id = ${id} ORDER BY created_at`;
  return {
    paper: {
      ...paperItem(row),
      dataUrl: row.data_url,
      artifactUrl: row.artifact_url,
      pdfBytes: row.pdf_bytes ?? null,
      pdfSha256: row.pdf_sha256 ?? null,
      articleIds: links.map((link) => link.article_id),
      error: row.error ?? null,
    },
  };
}

export async function paperPdfPath(id: string): Promise<string | null> {
  const [row] = await sql<{ pdf_path: string | null }[]>`SELECT pdf_path FROM paper_library pl WHERE id = ${id} AND pdf_status = 'parsed' AND ${PUBLIC_PAPER}`;
  return row?.pdf_path ?? null;
}

export async function paperMarkdown(limit = 10, q?: string): Promise<{ text: string; items: PaperListItem[] }> {
  const result = await listPapers({ page: 1, q: q ?? null, selected: true });
  const items = result.items.slice(0, Math.min(Math.max(limit, 1), 20));
  const lines = items.map((paper, index) => {
    const meta = [paper.venue, paper.year, paper.kind === "preprint" ? "预印本" : paper.kind === "peer_reviewed" ? "同行评审" : null].filter(Boolean).join(" · ");
    const insight = paper.analysis?.oneLine ?? paper.abstract ?? "暂无深度解读";
    return `${index + 1}. [${paper.title}](/papers/${paper.id})${meta ? `（${meta}）` : ""}\n   ${insight}`;
  });
  return { text: `# SecPulse 安全论文\n\n${lines.length ? lines.join("\n\n") : "暂无符合条件的精选论文。"}`, items };
}
