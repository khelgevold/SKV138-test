-- Additive migration; run as database owner only after release review.
BEGIN;
CREATE TABLE IF NOT EXISTS public.skv138_door_commands (
  request_hash text PRIMARY KEY CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  desired_locked boolean NOT NULL,
  requested_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  expires_at timestamptz NOT NULL,
  claimed_at timestamptz,
  confirmed_at timestamptz,
  outcome text NOT NULL DEFAULT 'pending' CHECK (outcome IN ('pending','unconfirmed','reported','failed')),
  CHECK (expires_at > requested_at),
  CHECK (confirmed_at IS NULL OR claimed_at IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS skv138_door_commands_requested_idx
  ON public.skv138_door_commands (requested_at DESC);
REVOKE ALL ON public.skv138_door_commands FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE ON public.skv138_door_commands TO skv138_app;
COMMIT;
