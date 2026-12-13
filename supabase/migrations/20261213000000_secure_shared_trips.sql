-- Shared trips are now looked up one at a time by their link token.
--
-- The old policy let anyone holding the public API key list every shared trip,
-- including the owner's user_id. This replaces it with a function that returns a
-- single trip for a matching token, without the owner's id.

CREATE OR REPLACE FUNCTION public.get_shared_trip(p_share_token TEXT)
RETURNS TABLE (
  id UUID,
  title TEXT,
  destination_id TEXT,
  destination_name TEXT,
  country TEXT,
  start_date DATE,
  end_date DATE,
  travelers INTEGER,
  budget NUMERIC,
  currency TEXT,
  travel_style TEXT,
  interests JSONB,
  itinerary JSONB,
  status TEXT,
  cover_image TEXT,
  is_public BOOLEAN,
  share_token TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    t.id, t.title, t.destination_id, t.destination_name, t.country,
    t.start_date, t.end_date, t.travelers, t.budget, t.currency,
    t.travel_style, t.interests, t.itinerary, t.status, t.cover_image,
    t.is_public, t.share_token
  FROM public.trips AS t
  WHERE t.share_token = p_share_token
    AND t.is_public = true;
$$;

REVOKE ALL ON FUNCTION public.get_shared_trip(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_shared_trip(TEXT) TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view public shared trips" ON public.trips;
