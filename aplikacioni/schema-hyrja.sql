-- DhuroGjak · Llogari me email dhe fjalëkalim (pa GitHub). Idempotente.

-- Fjalëkalimi nuk ruhet: vetëm hash-i scrypt me salt të rastësishëm.
ALTER TABLE perdoruesit ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE perdoruesit ADD COLUMN IF NOT EXISTS fjalekalimi_hash TEXT;
-- Rritet kur ndryshohet fjalëkalimi: të gjitha sesionet e vjetra (në pajisje të tjera) bëhen të pavlefshme.
ALTER TABLE perdoruesit ADD COLUMN IF NOT EXISTS versioni_sesionit INTEGER NOT NULL DEFAULT 1;
CREATE UNIQUE INDEX IF NOT EXISTS perdoruesit_email_uniq ON perdoruesit (lower(email));
ALTER TABLE perdoruesit DROP CONSTRAINT IF EXISTS perdoruesit_email_check;
ALTER TABLE perdoruesit ADD CONSTRAINT perdoruesit_email_check
  CHECK (email IS NULL OR (char_length(email) <= 254 AND email = lower(email) AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'));
ALTER TABLE perdoruesit DROP CONSTRAINT IF EXISTS perdoruesit_hash_check;
ALTER TABLE perdoruesit ADD CONSTRAINT perdoruesit_hash_check CHECK (fjalekalimi_hash IS NULL OR fjalekalimi_hash LIKE 'scrypt$%');

-- Tentativat e hyrjes dhe regjistrimit: për kufizimin kundër “brute force” (provimi i fjalëkalimeve).
CREATE TABLE IF NOT EXISTS hyrjet (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lloji TEXT NOT NULL CHECK (lloji IN ('hyrje','regjistrim')),
  email TEXT,
  ip TEXT,
  sukses BOOLEAN NOT NULL,
  krijuar_ne TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS hyrjet_email_idx ON hyrjet (email, krijuar_ne DESC);
CREATE INDEX IF NOT EXISTS hyrjet_ip_idx ON hyrjet (ip, krijuar_ne DESC);
-- Mbaj vetëm 30 ditët e fundit.
DELETE FROM hyrjet WHERE krijuar_ne < NOW() - INTERVAL '30 days';

SELECT COUNT(*) FILTER (WHERE email IS NOT NULL) AS me_email, COUNT(*) AS gjithsej FROM perdoruesit;
