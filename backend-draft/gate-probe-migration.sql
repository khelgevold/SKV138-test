BEGIN;

CREATE TABLE IF NOT EXISTS public.skv138_gate_probe (
  singleton boolean PRIMARY KEY CHECK (singleton),
  challenge_hash text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  received_at timestamptz
);

GRANT SELECT, INSERT, UPDATE ON public.skv138_gate_probe TO skv138_app;

COMMIT;
