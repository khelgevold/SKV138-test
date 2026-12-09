BEGIN;
CREATE TABLE IF NOT EXISTS public.skv138_push_preferences (
  type_id text PRIMARY KEY CHECK (type_id ~ '^[a-z][a-z0-9-]{0,63}$'),
  enabled boolean NOT NULL DEFAULT true,
  title_override text CHECK (char_length(title_override) BETWEEN 1 AND 120),
  body_override text CHECK (char_length(body_override) BETWEEN 1 AND 240),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.skv138_push_delivery (
  id uuid PRIMARY KEY,
  type_id text NOT NULL CHECK (type_id ~ '^[a-z][a-z0-9-]{0,63}$'),
  is_test boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  received_at timestamptz,
  opened_at timestamptz,
  failed_at timestamptz,
  error_code text CHECK (char_length(error_code) <= 64),
  receipt_hash text NOT NULL CHECK (receipt_hash ~ '^[a-f0-9]{64}$'),
  CHECK (sent_at IS NULL OR failed_at IS NULL)
);
CREATE INDEX IF NOT EXISTS skv138_push_delivery_type_created_idx
  ON public.skv138_push_delivery(type_id, created_at DESC);
CREATE INDEX IF NOT EXISTS skv138_push_delivery_created_idx
  ON public.skv138_push_delivery(created_at);
REVOKE ALL ON public.skv138_push_preferences, public.skv138_push_delivery FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skv138_push_preferences, public.skv138_push_delivery TO skv138_app;
COMMIT;
