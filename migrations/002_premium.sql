-- FedLine update: Premium + Discord banner.
-- Run once in the Neon SQL editor (safe to run more than once).
ALTER TABLE users ADD COLUMN IF NOT EXISTS banner text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_since timestamptz;
ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_payment_id text;
