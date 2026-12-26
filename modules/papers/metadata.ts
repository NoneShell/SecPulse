import * as cheerio from "cheerio";
import { sql } from "@aihot/backend/db";
import { guardedFetch } from "@aihot/backend/lib/http-fetch";
import { shortHash } from "@aihot/backend/lib/ids";

interface ArticlePaperInput {
  id: string;
  url: string;
  source_id: string;
  source_name: string;
  selection_class: string | null;
  title: string;
  original_title: string | null;
  summary: string | null;
  author: string | null;
  published_at: Date | null;
  selected: boolean;
  score: number | null;
}

const clean = (value: string | undefined | null) => value?.replace(/\s+/g, " ").trim() || null;
const normalizedTitle = (value: string) => value.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim().slice(0, 500);

function absolute(href: string | undefined, base: string): string | null {
  if (!href) return null;
  try {
    const url = new URL(href, base);
    return /^https?:$/.test(url.protocol) ? url.toString() : null;
  } catch { return null; }
}

function firstLink($: cheerio.CheerioAPI, selectors: string[], base: string): string | null {
  for (const selector of selectors) {
    const url = absolute($(selector).first().attr("href"), base);
    if (url) return url;
  }
  return null;
}

function firstMeta($: cheerio.CheerioAPI, names: string[]): string | null {
  for (const name of names) {
    const value = clean($(`meta[name="${name}"], meta[property="${name}"]`).first().attr("content"));
    if (value) return value;
  }
  return null;
}

function identifiers(url: string, $: cheerio.CheerioAPI) {
  const doiRaw = firstMeta($, ["citation_doi", "dc.identifier"]);
  const doi = clean(doiRaw?.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, ""))?.toLowerCase() ?? null;
  const arxivMatch = /arxiv\.org\/(?:abs|html|pdf)\/([^?#/]+?)(?:\.pdf)?$/i.exec(url);
  const iacrMatch = /eprint\.iacr\.org\/(\d{4}\/\d+)/i.exec(url);
  return { doi, arxivId: arxivMatch?.[1] ?? null, iacrId: iacrMatch?.[1] ?? null };
}

function paperPdf(url: string, $: cheerio.CheerioAPI, arxivId: string | null, iacrId: string | null): string | null {
  const cited = firstMeta($, ["citation_pdf_url"]);
  if (cited) return absolute(cited, url);
  if (arxivId) return `https://arxiv.org/pdf/${arxivId}.pdf`;
  if (iacrId) return `https://eprint.iacr.org/${iacrId}.pdf`;
  return firstLink($, [
    ".field-name-field-final-paper-pdf a[href]",
    ".paper-buttons a[href$='.pdf']",
    "a[href$='.pdf']",
  ], url);
}

function resourceLink($: cheerio.CheerioAPI, base: string, pattern: RegExp): string | null {
  for (const el of $("a[href]").toArray()) {
    const href = absolute($(el).attr("href"), base);
    const text = `${$(el).text()} ${href ?? ""}`;
    if (href && pattern.test(text)) return href;
  }
  return null;
}

function yearFrom(value: string | null, fallback: Date | null): number | null {
  const year = Number(/\b(19|20)\d{2}\b/.exec(value ?? "")?.[0] ?? fallback?.getUTCFullYear());
  return Number.isInteger(year) && year >= 1900 && year <= 2200 ? year : null;
}

export async function syncPaperArticle(articleId: string): Promise<{ paperId: string; deepRead: boolean } | null> {
  const [article] = await sql<ArticlePaperInput[]>`
    SELECT a.id, a.url, a.author, p.source_id, s.name AS source_name, s.selection_class,
      p.title, p.original_title, p.summary, p.published_at, p.selected, p.score
    FROM articles a JOIN publications p ON p.article_id = a.id JOIN sources s ON s.id = p.source_id
    WHERE a.id = ${articleId} AND p.category = 'papers' AND p.visibility = 'public' AND s.participation_mode = 'editorial'`;
  if (!article) return null;

  const response = await guardedFetch(article.url, { timeoutMs: 25_000, maxBytes: 8 * 1024 * 1024 });
  if (response.status < 200 || response.status >= 300) throw new Error(`paper metadata HTTP ${response.status}`);
  const $ = cheerio.load(response.text());
  const finalUrl = response.url || article.url;
  const ids = identifiers(finalUrl, $);
  const title = firstMeta($, ["citation_title", "dc.title", "og:title"]) ?? article.original_title ?? article.title;
  const metaAuthors = $("meta[name='citation_author']").map((_i, el) => clean($(el).attr("content"))).get().filter((v): v is string => !!v);
  const authors = metaAuthors.length ? metaAuthors : article.author ? article.author.split(/,|;|\band\b/i).map((v) => v.trim()).filter(Boolean) : [];
  const venue = firstMeta($, ["citation_conference_title", "citation_journal_title"])
    ?? (article.selection_class === "peer_reviewed" ? article.source_name.replace(/\s*[·:].*$/, "") : null);
  const date = firstMeta($, ["citation_publication_date", "citation_date", "dc.date"]);
  const abstract = firstMeta($, ["citation_abstract", "description", "og:description"])
    ?? clean($(".field-name-field-paper-description, .paper-data").first().text())
    ?? article.summary;
  const pdfUrl = paperPdf(finalUrl, $, ids.arxivId, ids.iacrId);
  const codeUrl = resourceLink($, finalUrl, /github\.com|gitlab\.com|\bcode\b/i);
  const dataUrl = resourceLink($, finalUrl, /\bdataset\b|\bdata\b|zenodo|figshare/i);
  const artifactUrl = resourceLink($, finalUrl, /\bartifact\b|reproduc/i);
  const kind = article.selection_class === "preprint" ? "preprint" : article.selection_class === "peer_reviewed" ? "peer_reviewed" : "unknown";
  const norm = normalizedTitle(title);
  const firstAuthor = authors[0]?.toLowerCase() ?? "";
  const canonicalKey = ids.doi ? `doi:${ids.doi}` : ids.arxivId ? `arxiv:${ids.arxivId.toLowerCase()}` : ids.iacrId ? `iacr:${ids.iacrId}` : `title:${shortHash(`${norm}|${firstAuthor}`, 32)}`;

  return sql.begin(async (tx) => {
    const [existing] = await tx<{ id: string }[]>`
      SELECT id FROM paper_library WHERE
        (${ids.doi}::text IS NOT NULL AND doi = ${ids.doi}) OR
        (${ids.arxivId}::text IS NOT NULL AND arxiv_id = ${ids.arxivId}) OR
        (${ids.iacrId}::text IS NOT NULL AND iacr_id = ${ids.iacrId}) OR
        (normalized_title = ${norm} AND lower(coalesce(authors->>0, '')) = ${firstAuthor})
      ORDER BY created_at LIMIT 1`;
    const paperId = existing?.id ?? `paper_${shortHash(canonicalKey, 24)}`;
    await tx`
      INSERT INTO paper_library (
        id, canonical_key, normalized_title, title, authors, abstract, venue, publication_kind,
        published_year, doi, arxiv_id, iacr_id, source_url, pdf_url, code_url, data_url, artifact_url,
        primary_article_id, selected, score, published_at
      ) VALUES (
        ${paperId}, ${canonicalKey}, ${norm}, ${title}, ${tx.json(authors)}, ${abstract}, ${venue}, ${kind},
        ${yearFrom(date, article.published_at)}, ${ids.doi}, ${ids.arxivId}, ${ids.iacrId}, ${finalUrl}, ${pdfUrl}, ${codeUrl}, ${dataUrl}, ${artifactUrl},
        ${article.id}, ${article.selected}, ${article.score}, ${article.published_at}
      ) ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title, normalized_title = EXCLUDED.normalized_title,
        authors = CASE WHEN jsonb_array_length(EXCLUDED.authors) > 0 THEN EXCLUDED.authors ELSE paper_library.authors END,
        abstract = coalesce(EXCLUDED.abstract, paper_library.abstract), venue = coalesce(EXCLUDED.venue, paper_library.venue),
        publication_kind = CASE WHEN EXCLUDED.publication_kind = 'peer_reviewed' THEN 'peer_reviewed' ELSE paper_library.publication_kind END,
        published_year = coalesce(EXCLUDED.published_year, paper_library.published_year), doi = coalesce(EXCLUDED.doi, paper_library.doi),
        arxiv_id = coalesce(EXCLUDED.arxiv_id, paper_library.arxiv_id), iacr_id = coalesce(EXCLUDED.iacr_id, paper_library.iacr_id),
        source_url = EXCLUDED.source_url, pdf_url = coalesce(EXCLUDED.pdf_url, paper_library.pdf_url),
        code_url = coalesce(EXCLUDED.code_url, paper_library.code_url), data_url = coalesce(EXCLUDED.data_url, paper_library.data_url),
        artifact_url = coalesce(EXCLUDED.artifact_url, paper_library.artifact_url), primary_article_id = EXCLUDED.primary_article_id,
        selected = paper_library.selected OR EXCLUDED.selected, score = greatest(paper_library.score, EXCLUDED.score),
        published_at = coalesce(EXCLUDED.published_at, paper_library.published_at), updated_at = now(), error = NULL`;
    await tx`INSERT INTO paper_article_links (article_id, paper_id, relation) VALUES (
      ${article.id}, ${paperId}, ${kind === "preprint" ? "preprint" : kind === "peer_reviewed" ? "published" : "version"}
    ) ON CONFLICT (article_id) DO UPDATE SET paper_id = EXCLUDED.paper_id, relation = EXCLUDED.relation`;
    const [state] = await tx<{ selected: boolean; pdf_url: string | null; analysis_status: string }[]>`
      UPDATE paper_library pl SET
        selected = EXISTS (SELECT 1 FROM paper_article_links pal JOIN publications p ON p.article_id = pal.article_id WHERE pal.paper_id = pl.id AND p.selected),
        score = (SELECT max(p.score) FROM paper_article_links pal JOIN publications p ON p.article_id = pal.article_id WHERE pal.paper_id = pl.id),
        updated_at = now()
      WHERE id = ${paperId} RETURNING selected, pdf_url, analysis_status`;
    return { paperId, deepRead: Boolean(state?.selected && state.pdf_url && state.analysis_status !== "complete") };
  });
}

export async function missingPaperArticles(limit = 100): Promise<string[]> {
  const rows = await sql<{ article_id: string }[]>`
    SELECT p.article_id FROM publications p JOIN sources s ON s.id = p.source_id
    LEFT JOIN paper_article_links pal ON pal.article_id = p.article_id
    WHERE p.category = 'papers' AND p.visibility = 'public' AND p.eligible AND s.participation_mode = 'editorial' AND pal.article_id IS NULL
    ORDER BY p.selected DESC, p.timeline_at DESC LIMIT ${limit}`;
  return rows.map((row) => row.article_id);
}
