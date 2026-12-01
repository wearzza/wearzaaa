ALTER TABLE public.sellers ADD COLUMN IF NOT EXISTS delivery_provinces text[] NOT NULL DEFAULT '{}';
CREATE OR REPLACE FUNCTION public.wearza_validate_delivery_coverage() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF TG_OP = 'INSERT' OR NEW.delivery_provinces IS DISTINCT FROM OLD.delivery_provinces THEN
  IF cardinality(NEW.delivery_provinces) < 1 OR cardinality(NEW.delivery_provinces) > 7 OR EXISTS (SELECT 1 FROM unnest(NEW.delivery_provinces) p WHERE p IS NULL OR p NOT IN ('Koshi','Madhesh','Bagmati','Gandaki','Lumbini','Karnali','Sudurpashchim')) OR cardinality(NEW.delivery_provinces) <> (SELECT count(DISTINCT p) FROM unnest(NEW.delivery_provinces) p) THEN
   RAISE EXCEPTION 'Choose at least one valid, distinct Nepal province for delivery.';
  END IF;
  IF NEW.policy_version IS DISTINCT FROM '2026-12-01' OR NEW.terms_agreed IS NOT TRUE OR NEW.refund_policy_agreed IS NOT TRUE OR NEW.self_delivery IS NOT TRUE THEN
   RAISE EXCEPTION 'Accept the current seller policies and self-delivery commitment.';
  END IF;
  NEW.policies_accepted_at := now();
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER wearza_delivery_coverage BEFORE INSERT OR UPDATE ON public.sellers FOR EACH ROW EXECUTE FUNCTION public.wearza_validate_delivery_coverage();
CREATE OR REPLACE FUNCTION public.wearza_validate_order_delivery() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE s public.sellers%ROWTYPE;
BEGIN
 SELECT * INTO s FROM public.sellers WHERE id = NEW.seller_id FOR SHARE;
 IF NOT FOUND OR s.status <> 'approved' THEN RAISE EXCEPTION 'This shop is unavailable.'; END IF;
 IF cardinality(s.delivery_provinces) < 1 OR s.policy_version IS DISTINCT FROM '2026-12-01' OR s.self_delivery IS NOT TRUE OR s.terms_agreed IS NOT TRUE OR s.refund_policy_agreed IS NOT TRUE THEN
  RAISE EXCEPTION 'This shop must confirm its delivery coverage and current seller policies before accepting orders.';
 END IF;
 IF NEW.province IS NULL OR NOT (NEW.province = ANY(s.delivery_provinces)) THEN
  RAISE EXCEPTION 'This shop does not deliver to your selected province.';
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER wearza_order_delivery BEFORE INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.wearza_validate_order_delivery();