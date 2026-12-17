-- LeadCommand marketing site — isolated from the LeadCommand product database.
CREATE TABLE IF NOT EXISTS intake (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('access','demo','contact','enterprise')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  role TEXT,
  team_size TEXT,
  monthly_volume TEXT,
  markets TEXT,
  current_stack TEXT,
  message TEXT,
  source_path TEXT,
  ip_hash TEXT NOT NULL,
  user_agent TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS intake_created_idx ON intake (created_at);
CREATE INDEX IF NOT EXISTS intake_iphash_idx ON intake (ip_hash, created_at);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  ref TEXT,
  props TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS events_day_name_idx ON events (day, name);

CREATE TABLE IF NOT EXISTS specialist_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  matched TEXT,
  mode TEXT NOT NULL,
  grounded INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS specialist_iphash_idx ON specialist_log (ip_hash, created_at);
