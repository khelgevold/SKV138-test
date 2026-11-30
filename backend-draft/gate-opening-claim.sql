BEGIN;
ALTER TABLE public.skv_gate_open_requests ADD COLUMN IF NOT EXISTS claimed_at timestamptz;
ALTER TABLE public.skv_gate_open_guard ADD COLUMN IF NOT EXISTS last_claimed_at timestamptz;
CREATE OR REPLACE FUNCTION public.skv_gate_claim_open(p_request_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog, public AS $$
DECLARE v_last timestamptz; v_now timestamptz;
BEGIN
 SELECT last_claimed_at INTO v_last FROM public.skv_gate_open_guard WHERE singleton=true FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 v_now := clock_timestamp();
 IF v_last IS NOT NULL AND v_now < v_last + interval '30 seconds' THEN RETURN false; END IF;
 UPDATE public.skv_gate_open_requests SET claimed_at=v_now
 WHERE request_id=p_request_id AND claimed_at IS NULL AND status='requested'
 AND requested_at > v_now - interval '20 seconds';
 IF NOT FOUND THEN RETURN false; END IF;
 UPDATE public.skv_gate_open_guard SET last_claimed_at=v_now WHERE singleton=true;
 RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.skv_gate_claim_open(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.skv_gate_claim_open(uuid) TO skv138_app;
COMMIT;
