-- Allow 'guest' role in push_subscriptions and track day-before reminders on events

CREATE TABLE IF NOT EXISTS push_subscriptions_new (
  endpoint TEXT PRIMARY KEY,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'couple', 'guest')),
  event_slug TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO push_subscriptions_new (endpoint, p256dh, auth, role, event_slug, created_at)
SELECT endpoint, p256dh, auth, role, event_slug, created_at FROM push_subscriptions;

DROP TABLE push_subscriptions;

ALTER TABLE push_subscriptions_new RENAME TO push_subscriptions;

CREATE INDEX IF NOT EXISTS idx_push_subs_role_slug
  ON push_subscriptions (role, event_slug);

ALTER TABLE events ADD COLUMN reminder_sent_at TEXT;
