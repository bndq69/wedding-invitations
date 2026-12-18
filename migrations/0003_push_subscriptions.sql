-- Store Web Push subscriptions for platform admin and couples
-- Works on Cloudflare Free Tier with zero external dependencies

CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'couple')),
  event_slug TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_push_subs_role_slug
  ON push_subscriptions (role, event_slug);
