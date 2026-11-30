BEGIN;
CREATE TABLE IF NOT EXISTS public.skv_gate_open_requests (
  request_id uuid PRIMARY KEY,
  requested_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  source text NOT NULL CHECK (source IN ('admin','guest')),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','call_started','failed','unconfirmed')),
  confirmed_at timestamptz
);
CREATE INDEX IF NOT EXISTS skv_gate_open_requests_time_idx ON public.skv_gate_open_requests (requested_at DESC);
CREATE TABLE IF NOT EXISTS public.skv_gate_open_guard (
  singleton boolean PRIMARY KEY CHECK (singleton),
  last_accepted_at timestamptz
);
INSERT INTO public.skv_gate_open_guard(singleton) VALUES (true) ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.skv_gate_reserve_open(p_request_id uuid, p_source text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog, public AS $$
DECLARE
  v_last timestamptz;
  v_now timestamptz;
BEGIN
  SELECT last_accepted_at INTO v_last FROM public.skv_gate_open_guard WHERE singleton = true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Gate guard missing'; END IF;
  v_now := clock_timestamp();
  IF v_last IS NOT NULL AND v_now < v_last + interval '30 seconds' THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM public.skv_gate_open_requests WHERE request_id = p_request_id) THEN RETURN false; END IF;
  INSERT INTO public.skv_gate_open_requests(request_id, requested_at, source) VALUES (p_request_id, v_now, p_source);
  UPDATE public.skv_gate_open_guard SET last_accepted_at = v_now WHERE singleton = true;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.skv_gate_reserve_open(uuid,text) FROM PUBLIC;
COMMIT;
