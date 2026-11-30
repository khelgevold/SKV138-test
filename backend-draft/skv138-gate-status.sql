CREATE TABLE IF NOT EXISTS public.skv138_gate_status (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  received_at timestamptz NOT NULL DEFAULT now(),
  battery_percent integer NOT NULL CHECK (battery_percent BETWEEN 0 AND 100),
  cell_signal_strength integer CHECK (cell_signal_strength BETWEEN -150 AND -1),
  external_power boolean
);
