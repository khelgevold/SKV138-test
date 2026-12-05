BEGIN;
CREATE TABLE IF NOT EXISTS public.skv138_door_status (
 singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
 locked boolean NOT NULL,
 battery_percent integer CHECK (battery_percent BETWEEN 0 AND 100),
 received_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE IF NOT EXISTS public.skv138_door_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 locked boolean NOT NULL,
 received_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
GRANT SELECT, INSERT, UPDATE ON public.skv138_door_status TO skv138_app;
GRANT SELECT, INSERT ON public.skv138_door_events TO skv138_app;
GRANT USAGE ON SEQUENCE public.skv138_door_events_id_seq TO skv138_app;
COMMIT;
