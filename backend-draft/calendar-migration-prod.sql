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
  reflected boolean NOT NULL DEFAULT false,
  ignored boolean NOT NULL DEFAULT false,
  approved boolean NOT NULL DEFAULT false,
  notification_pending boolean NOT NULL DEFAULT false,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (platform, uid)
);

-- Also supports rerunning after an earlier preparatory schema.
ALTER TABLE public.skv138_calendar_events
  ADD COLUMN IF NOT EXISTS reflected boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ignored boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS approved boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS notification_pending boolean NOT NULL DEFAULT false;

CREATE UNIQUE INDEX IF NOT EXISTS skv138_calendar_linked_booking_idx
  ON public.skv138_calendar_events(booking_id) WHERE booking_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS skv138_calendar_events_period_idx
  ON public.skv138_calendar_events(starts_on, ends_on);

CREATE TABLE IF NOT EXISTS public.skv138_calendar_exports (
  platform text NOT NULL CHECK (platform IN ('Airbnb', 'Booking.com')),
  uid text NOT NULL,
  starts_on date NOT NULL,
  ends_on date NOT NULL CHECK (ends_on > starts_on),
  last_published_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (platform, uid, starts_on, ends_on)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skv138_calendar_exports TO skv138_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.skv138_calendar_sources TO skv138_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skv138_calendar_events TO skv138_app;

COMMIT;
