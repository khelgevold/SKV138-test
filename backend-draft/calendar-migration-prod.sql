-- Additive migration for SKV138 PROD. Run as database owner when release is ready.
-- Existing bookings and shared-state tables are retained.
BEGIN;

CREATE TABLE IF NOT EXISTS public.skv138_calendar_sources (
  platform text PRIMARY KEY CHECK (platform IN ('Airbnb', 'Booking.com')),
  url_encrypted text NOT NULL,
  enabled boolean NOT NULL DEFAULT false,
  reservations_only boolean NOT NULL DEFAULT false,
  version bigint NOT NULL DEFAULT 1 CHECK (version > 0),
  lease_id text,
  lease_until timestamptz,
  last_attempt_at timestamptz,
  last_success_at timestamptz,
  last_error text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.skv138_calendar_events (
  platform text NOT NULL REFERENCES public.skv138_calendar_sources(platform),
  uid text NOT NULL CHECK (length(uid) BETWEEN 1 AND 1024),
  starts_on date NOT NULL,
  ends_on date NOT NULL CHECK (ends_on > starts_on),
  kind text NOT NULL CHECK (kind IN ('reservation', 'block', 'review', 'cancelled')),
  revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0),
  booking_id text,
  missing boolean NOT NULL DEFAULT false,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (platform, uid)
);

CREATE UNIQUE INDEX IF NOT EXISTS skv138_calendar_linked_booking_idx
  ON public.skv138_calendar_events(booking_id) WHERE booking_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS skv138_calendar_events_period_idx
  ON public.skv138_calendar_events(starts_on, ends_on);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.skv138_calendar_sources TO skv138_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skv138_calendar_events TO skv138_app;

COMMIT;
