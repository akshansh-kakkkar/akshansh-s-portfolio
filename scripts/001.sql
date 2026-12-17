CREATE TABLE IF NOT EXISTS portfolio(id integer PRIMARY KEY CHECK(id=1),revision integer NOT NULL DEFAULT 1,draft jsonb NOT NULL,live jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS inquiries(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),body jsonb NOT NULL,created timestamptz NOT NULL DEFAULT now(),status text NOT NULL DEFAULT 'New');
CREATE TABLE IF NOT EXISTS limits(key text PRIMARY KEY,n int NOT NULL,expires timestamptz NOT NULL);
