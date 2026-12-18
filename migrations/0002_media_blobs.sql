-- Store compressed wedding photos and short audio directly in D1
-- Eliminates R2 card/billing requirement on Cloudflare Free Tier

CREATE TABLE IF NOT EXISTS media_blobs (
  media_key TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL REFERENCES events(slug) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  data BLOB NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_media_blobs_slug
  ON media_blobs (event_slug);
