-- D1 Schema for Far7ty (Self-Serve Digital Wedding Invitations)

CREATE TABLE IF NOT EXISTS events (
  slug TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'archived')),
  theme TEXT NOT NULL DEFAULT 'royal-gold',
  custom_colors_json TEXT,
  name_font TEXT NOT NULL DEFAULT 'ruqaa',
  frame_style TEXT NOT NULL DEFAULT 'royal',
  particle_effect TEXT NOT NULL DEFAULT 'petals',
  audio_mode TEXT NOT NULL DEFAULT 'preset',
  audio_track TEXT NOT NULL DEFAULT 'zaffah',
  default_lang TEXT NOT NULL DEFAULT 'ar',
  couple_json TEXT NOT NULL,
  event_json TEXT NOT NULL,
  schedule_json TEXT NOT NULL DEFAULT '[]',
  guidelines_json TEXT NOT NULL DEFAULT '[]',
  features_json TEXT NOT NULL DEFAULT '{"rsvp":true,"wishes":true,"guestLinks":true}',
  whatsapp_contact TEXT,
  dashboard_password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_events_status_updated
  ON events (status, updated_at DESC);

CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL REFERENCES events(slug) ON DELETE CASCADE,
  media_key TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_photos_slug_order
  ON photos (event_slug, sort_order ASC);

CREATE TABLE IF NOT EXISTS rsvps (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL REFERENCES events(slug) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK (attendance IN ('attending', 'declined')),
  companions INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_rsvps_slug_created
  ON rsvps (event_slug, created_at DESC);

CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL REFERENCES events(slug) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  message TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_wishes_slug_hidden_created
  ON wishes (event_slug, hidden, created_at DESC);
