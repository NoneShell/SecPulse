CREATE INDEX CONCURRENTLY IF NOT EXISTS paper_library_updated_idx ON paper_library (updated_at DESC, id);
