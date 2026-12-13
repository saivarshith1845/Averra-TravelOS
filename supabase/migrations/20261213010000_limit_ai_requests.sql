-- Counts AI planning requests so one account can't run up the AI bill.
-- Only record_ai_request() can read or change the counts.

CREATE TABLE IF NOT EXISTS public.ai_usage (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  used_on DATE NOT NULL DEFAULT (NOW() AT TIME ZONE 'utc')::date,
  requests INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, used_on)
);

ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ai_usage FROM anon, authenticated;

-- Records one request for the signed-in user. Returns false once today's limit is reached.
-- The single upsert keeps simultaneous requests from slipping past the limit.
CREATE OR REPLACE FUNCTION public.record_ai_request(p_daily_limit INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in required' USING ERRCODE = '42501';
  END IF;
  IF p_daily_limit < 1 THEN
    RETURN false;
  END IF;

  INSERT INTO public.ai_usage AS usage (user_id, used_on, requests)
  VALUES (auth.uid(), (NOW() AT TIME ZONE 'utc')::date, 1)
  ON CONFLICT (user_id, used_on) DO UPDATE
    SET requests = usage.requests + 1
    WHERE usage.requests < p_daily_limit;

  RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.record_ai_request(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_ai_request(INTEGER) TO authenticated;
