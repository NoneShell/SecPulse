CREATE TABLE IF NOT EXISTS paper_article_links (
  article_id text PRIMARY KEY REFERENCES articles(id) ON DELETE CASCADE,
  paper_id text NOT NULL REFERENCES paper_library(id) ON DELETE CASCADE,
  relation text NOT NULL DEFAULT 'version' CHECK (relation IN ('primary', 'preprint', 'published', 'version')),
  created_at timestamptz NOT NULL DEFAULT now()
);
