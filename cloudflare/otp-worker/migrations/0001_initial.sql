CREATE TABLE IF NOT EXISTS otp_codes (
  email_hash TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  consumed INTEGER NOT NULL DEFAULT 0,
  last_sent_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  limit_key TEXT PRIMARY KEY,
  day_key TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  last_sent_at INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_otp_expiry ON otp_codes(expires_at);
