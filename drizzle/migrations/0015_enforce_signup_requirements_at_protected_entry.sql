CREATE OR REPLACE FUNCTION public.wearza_validate_seller_signup() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
BEGIN
 IF NOT NEW.self_delivery OR NOT NEW.terms_agreed OR NOT NEW.terms_business_agreed OR NOT NEW.terms_legal_agreed OR NOT NEW.refund_policy_agreed OR NEW.policy_version IS NULL THEN
 RAISE EXCEPTION 'Self-delivery and all seller agreements must be accepted before signup.'; END IF;
 IF nullif(trim(coalesce(NEW.full_name,'')),'') IS NULL OR nullif(trim(coalesce(NEW.phone,'')),'') IS NULL
 OR nullif(trim(coalesce(NEW.email,'')),'') IS NULL OR nullif(trim(coalesce(NEW.business_name,'')),'') IS NULL
 OR nullif(trim(coalesce(NEW.province,'')),'') IS NULL OR nullif(trim(coalesce(NEW.district,'')),'') IS NULL
 OR nullif(trim(coalesce(NEW.municipality,'')),'') IS NULL OR coalesce(NEW.ward_number,0)<1
 OR nullif(trim(coalesce(NEW.face_image_url,'')),'') IS NULL OR nullif(trim(coalesce(NEW.citizenship_front_url,'')),'') IS NULL
 OR nullif(trim(coalesce(NEW.citizenship_back_url,'')),'') IS NULL OR nullif(trim(coalesce(NEW.shop_registration_url,'')),'') IS NULL
 OR nullif(trim(coalesce(NEW.pan_vat_url,'')),'') IS NULL THEN
 RAISE EXCEPTION 'Complete all required seller identity, business and location fields.'; END IF;
 IF NEW.delivery_provinces IS NULL OR cardinality(NEW.delivery_provinces)<1
 OR NOT(NEW.delivery_provinces<@ARRAY['Koshi','Madhesh','Bagmati','Gandaki','Lumbini','Karnali','Sudurpashchim']::text[])
 OR cardinality(NEW.delivery_provinces)<>(SELECT count(DISTINCT value) FROM unnest(NEW.delivery_provinces) AS value) THEN
 RAISE EXCEPTION 'Choose at least one valid, distinct Nepal province for delivery.'; END IF;
 NEW.policies_accepted_at:=now(); NEW.commission_rate:=10; RETURN NEW;
END $$;
ALTER FUNCTION public.wearza_session_seller() SET search_path=public,extensions,pg_temp;
ALTER FUNCTION public.wearza_session_admin() SET search_path=public,extensions,pg_temp;
ALTER FUNCTION public.wearza_seller_login(text,text) SET search_path=public,extensions,pg_temp;
ALTER FUNCTION public.wearza_admin_login(text,text) SET search_path=public,extensions,pg_temp;
ALTER FUNCTION public.wearza_signup_seller(jsonb,text) SET search_path=public,extensions,pg_temp;
ALTER FUNCTION public.wearza_change_seller_password(text) SET search_path=public,extensions,pg_temp;
ALTER FUNCTION public.wearza_logout() SET search_path=public,extensions,pg_temp;
