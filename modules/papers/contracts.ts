export type PaperKind = "preprint" | "peer_reviewed" | "unknown";
export type PaperPdfStatus = "pending" | "fetching" | "parsed" | "unavailable" | "failed";
export type PaperAnalysisStatus = "pending" | "running" | "complete" | "failed";

export interface PaperDeepAnalysis {
  oneLine: string;
  researchQuestion: string;
  threatModel: string;
  method: string;
  evidence: string;
  keyResults: string[];
  limitations: string[];
  artifacts: string[];
  practitionerValue: string;
  topics: string[];
}

export interface PaperListItem {
  id: string;
  title: string;
  authors: string[];
  abstract: string | null;
  venue: string | null;
  kind: PaperKind;
  year: number | null;
  doi: string | null;
  arxivId: string | null;
  iacrId: string | null;
  sourceUrl: string;
  pdfUrl: string | null;
  codeUrl: string | null;
  selected: boolean;
  score: number | null;
  pdfStatus: PaperPdfStatus;
  analysisStatus: PaperAnalysisStatus;
  analysis: PaperDeepAnalysis | null;
  publishedAt: string | null;
  updatedAt: string;
}

export interface PapersResponse {
  items: PaperListItem[];
  featured: PaperListItem[];
  page: number;
  pageCount: number;
  total: number;
  stats: { total: number; selected: number; deepRead: number; preprints: number; peerReviewed: number };
  filters: { q: string | null; kind: PaperKind | null; venue: string | null; year: number | null; selected: boolean };
  venues: string[];
  years: number[];
}

export interface PaperDetailResponse {
  paper: PaperListItem & {
    dataUrl: string | null;
    artifactUrl: string | null;
    pdfBytes: number | null;
    pdfSha256: string | null;
    articleIds: string[];
    error: string | null;
  };
}
