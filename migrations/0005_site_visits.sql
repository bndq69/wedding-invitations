-- Lightweight daily aggregated visit counter for Admin dashboard
CREATE TABLE IF NOT EXISTS site_visits (
  visit_date TEXT NOT NULL,
  page_key TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (visit_date, page_key)
);

CREATE INDEX IF NOT EXISTS idx_site_visits_date ON site_visits (visit_date);
