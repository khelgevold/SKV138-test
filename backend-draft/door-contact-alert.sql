BEGIN;
CREATE TABLE IF NOT EXISTS public.skv138_door_contact_alert (
 singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
 contact_lost boolean NOT NULL DEFAULT false
);
INSERT INTO public.skv138_door_contact_alert(singleton) VALUES(true) ON CONFLICT DO NOTHING;
GRANT SELECT, UPDATE ON public.skv138_door_contact_alert TO skv138_app;
COMMIT;
