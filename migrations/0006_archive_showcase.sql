-- Track showcase visibility and post-wedding archive reminder push
ALTER TABLE events ADD COLUMN show_in_showcase INTEGER NOT NULL DEFAULT 1;
ALTER TABLE events ADD COLUMN archive_reminder_sent_at TEXT;
