BEGIN;

ALTER TABLE public.skv138_gate_status
  ADD COLUMN IF NOT EXISTS unplugged_since timestamptz,
  ADD COLUMN IF NOT EXISTS low_battery_since timestamptz;

ALTER TABLE public.skv138_gate_contact_alert
  ADD COLUMN IF NOT EXISTS unplugged_alerted_since timestamptz,
  ADD COLUMN IF NOT EXISTS low_battery_alerted_since timestamptz;

COMMIT;
