-- DhuroGjak · Dy gjuhë (shqip / anglisht). Idempotente.

-- Gjuha e preferuar e përdoruesit: njoftimet push dërgohen në këtë gjuhë.
ALTER TABLE perdoruesit ADD COLUMN IF NOT EXISTS gjuha TEXT NOT NULL DEFAULT 'sq';
ALTER TABLE perdoruesit DROP CONSTRAINT IF EXISTS perdoruesit_gjuha_check;
ALTER TABLE perdoruesit ADD CONSTRAINT perdoruesit_gjuha_check CHECK (gjuha IN ('sq','en'));

-- Njoftimet ruajnë parametrat (grupi, spitali, afati…), që teksti të ndërtohet në gjuhën e lexuesit.
ALTER TABLE njoftimet ADD COLUMN IF NOT EXISTS parametrat JSONB;

SELECT gjuha, COUNT(*) FROM perdoruesit GROUP BY gjuha;

-- Njoftimet e vjetra pa parametra (vetëm tekst shqip) hiqen, që të mos përzihen gjuhët.
DELETE FROM njoftimet WHERE parametrat IS NULL;
