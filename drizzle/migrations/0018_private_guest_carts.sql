CREATE TABLE public.guest_carts (token_hash text PRIMARY KEY CHECK (token_hash ~ '^[a-f0-9]{64}$'), items jsonb NOT NULL DEFAULT '[]'::jsonb, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.guest_carts TO service_role;
REVOKE ALL ON public.guest_carts FROM anon, authenticated;
ALTER TABLE public.guest_carts ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.wearza_guest_cart(_token text, _items jsonb DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE _hash text; _row jsonb; _item jsonb;
BEGIN
 IF _token IS NULL OR _token !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid cart key'; END IF;
 _hash := encode(sha256(convert_to(_token, 'UTF8')), 'hex');
 IF _items IS NOT NULL THEN
  IF jsonb_typeof(_items) <> 'array' OR jsonb_array_length(_items)>200 OR octet_length(_items::text)>50000 THEN RAISE EXCEPTION 'Invalid cart'; END IF;
  FOR _item IN SELECT value FROM jsonb_array_elements(_items) LOOP
   IF jsonb_typeof(_item)<>'object' OR coalesce(_item->>'productId','') !~ '^[a-f0-9-]{36}$' OR coalesce(_item->>'quantity','') !~ '^[0-9]{1,5}$' OR (_item->>'quantity')::int NOT BETWEEN 1 AND 99999 OR length(coalesce(_item->>'variantId',''))>200 OR length(coalesce(_item->>'selectedSize',''))>100 THEN RAISE EXCEPTION 'Invalid cart item'; END IF;
  END LOOP;
  INSERT INTO public.guest_carts(token_hash,items) VALUES(_hash,_items) ON CONFLICT(token_hash) DO UPDATE SET items=excluded.items,updated_at=now();
 END IF;
 SELECT items INTO _row FROM public.guest_carts WHERE token_hash=_hash;
 RETURN coalesce(_row,'[]'::jsonb);
END; $$;
REVOKE ALL ON FUNCTION public.wearza_guest_cart(text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.wearza_guest_cart(text,jsonb) TO anon,authenticated;