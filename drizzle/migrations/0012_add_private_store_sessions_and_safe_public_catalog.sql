CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE public.wearza_seller_sessions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), seller_id uuid NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
 token_hash text NOT NULL UNIQUE, expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.wearza_seller_sessions TO service_role;
ALTER TABLE public.wearza_seller_sessions ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.wearza_admin_sessions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token_hash text NOT NULL UNIQUE,
 expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.wearza_admin_sessions TO service_role;
ALTER TABLE public.wearza_admin_sessions ENABLE ROW LEVEL SECURITY;
CREATE INDEX wearza_seller_sessions_lookup ON public.wearza_seller_sessions(token_hash, expires_at);
CREATE INDEX wearza_admin_sessions_lookup ON public.wearza_admin_sessions(token_hash, expires_at);

CREATE OR REPLACE FUNCTION public.wearza_request_token() RETURNS text LANGUAGE sql STABLE SET search_path=public,pg_temp AS $$
 SELECT nullif(coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'x-wearza-session',''),'')
$$;
CREATE OR REPLACE FUNCTION public.wearza_session_seller() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp,extensions AS $$
 SELECT ss.seller_id FROM public.wearza_seller_sessions ss
 WHERE ss.token_hash=encode(digest(coalesce(public.wearza_request_token(),''),'sha256'),'hex')
 AND ss.expires_at>now() AND length(coalesce(public.wearza_request_token(),''))>=64 LIMIT 1
$$;
CREATE OR REPLACE FUNCTION public.wearza_session_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp,extensions AS $$
 SELECT EXISTS(SELECT 1 FROM public.wearza_admin_sessions a WHERE a.token_hash=encode(digest(coalesce(public.wearza_request_token(),''),'sha256'),'hex')
 AND a.expires_at>now() AND length(coalesce(public.wearza_request_token(),''))>=64)
$$;
CREATE OR REPLACE FUNCTION public.wearza_can_sell() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT EXISTS(SELECT 1 FROM public.sellers s WHERE s.id=public.wearza_session_seller() AND s.status='approved')
$$;
CREATE OR REPLACE FUNCTION public.wearza_private_seller_json(s public.sellers) RETURNS jsonb LANGUAGE sql STABLE SET search_path=public,pg_temp AS $$
 SELECT to_jsonb(s)-'password_hash'
$$;
CREATE OR REPLACE FUNCTION public.wearza_public_seller_json(s public.sellers) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT jsonb_build_object('id',s.id,'full_name',s.full_name,'phone',s.phone,'email',s.email,'business_name',s.business_name,
 'instagram',s.instagram,'tiktok',s.tiktok,'shop_logo_url',s.shop_logo_url,'shop_description',s.shop_description,
 'shop_location',s.shop_location,'province',s.province,'district',s.district,'municipality',s.municipality,
 'ward_number',s.ward_number,'map_url',s.map_url,'status',s.status,'shop_slug',s.shop_slug,'shop_banner_url',s.shop_banner_url,
 'delivery_provinces',s.delivery_provinces,'policy_version',s.policy_version,'created_at',s.created_at,'updated_at',s.updated_at)
$$;
CREATE OR REPLACE FUNCTION public.wearza_seller_login(_email text,_password text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp,extensions AS $$
DECLARE s public.sellers%ROWTYPE; token text;
BEGIN
 SELECT * INTO s FROM public.sellers WHERE lower(email)=lower(trim(coalesce(_email,''))) LIMIT 1;
 IF NOT FOUND OR length(coalesce(_password,''))<1 OR NOT((s.password_hash LIKE '$2%' AND s.password_hash=crypt(_password,s.password_hash))
 OR s.password_hash=encode(convert_to(_password||'__wearza__','UTF8'),'base64')) THEN RETURN jsonb_build_object('error','Invalid email or password'); END IF;
 IF s.status='banned' THEN RETURN jsonb_build_object('error','Your account has been banned. Contact admin.'); END IF;
 IF s.status='rejected' THEN RETURN jsonb_build_object('error','Your seller application was rejected.'); END IF;
 token:=encode(gen_random_bytes(32),'hex');
 INSERT INTO public.wearza_seller_sessions(seller_id,token_hash,expires_at) VALUES(s.id,encode(digest(token,'sha256'),'hex'),now()+interval '30 days');
 DELETE FROM public.wearza_seller_sessions WHERE expires_at<=now();
 RETURN jsonb_build_object('token',token,'seller',public.wearza_private_seller_json(s));
END $$;
CREATE OR REPLACE FUNCTION public.wearza_admin_login(_email text,_password text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp,extensions AS $$
DECLARE expected_email text; expected_hash text; token text;
BEGIN
 SELECT value INTO expected_email FROM public.app_settings WHERE key='admin_email';
 SELECT value INTO expected_hash FROM public.app_settings WHERE key='admin_password_hash';
 IF expected_email IS NULL OR expected_hash IS NULL OR lower(expected_email)<>lower(trim(coalesce(_email,'')))
 OR length(coalesce(_password,''))<1 OR expected_hash<>crypt(_password,expected_hash) THEN RETURN jsonb_build_object('error','Invalid admin credentials'); END IF;
 token:=encode(gen_random_bytes(32),'hex');
 INSERT INTO public.wearza_admin_sessions(token_hash,expires_at) VALUES(encode(digest(token,'sha256'),'hex'),now()+interval '12 hours');
 DELETE FROM public.wearza_admin_sessions WHERE expires_at<=now();
 RETURN jsonb_build_object('token',token);
END $$;
CREATE OR REPLACE FUNCTION public.wearza_signup_seller(_profile jsonb,_password text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp,extensions AS $$
DECLARE s public.sellers%ROWTYPE; token text;
BEGIN
 IF length(coalesce(_password,''))<8 THEN RAISE EXCEPTION 'Password must be at least 8 characters.'; END IF;
 IF coalesce(trim(_profile->>'email'),'')!~*'^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'Enter a valid email address.'; END IF;
 IF EXISTS(SELECT 1 FROM public.sellers WHERE lower(email)=lower(trim(_profile->>'email'))) THEN RETURN jsonb_build_object('error','An account with this email already exists'); END IF;
 INSERT INTO public.sellers(full_name,phone,email,business_name,instagram,tiktok,shop_logo_url,shop_description,shop_location,
 province,district,municipality,ward_number,map_url,password_hash,status,face_image_url,shop_registration_url,pan_vat_url,
 business_license_url,citizenship_front_url,citizenship_back_url,terms_agreed,terms_business_agreed,terms_legal_agreed,
 commission_rate,self_delivery,refund_policy_agreed,policy_version,policies_accepted_at,delivery_provinces)
 VALUES(trim(_profile->>'full_name'),trim(_profile->>'phone'),lower(trim(_profile->>'email')),trim(_profile->>'business_name'),
 nullif(trim(_profile->>'instagram'),''),nullif(trim(_profile->>'tiktok'),''),nullif(trim(_profile->>'shop_logo_url'),''),
 nullif(trim(_profile->>'shop_description'),''),_profile->>'shop_location',_profile->>'province',_profile->>'district',
 _profile->>'municipality',nullif(_profile->>'ward_number','')::integer,nullif(trim(_profile->>'map_url'),''),
 crypt(_password,gen_salt('bf')),'pending',_profile->>'face_image_url',_profile->>'shop_registration_url',_profile->>'pan_vat_url',
 nullif(_profile->>'business_license_url',''),_profile->>'citizenship_front_url',_profile->>'citizenship_back_url',
 coalesce((_profile->>'terms_agreed')::boolean,false),coalesce((_profile->>'terms_business_agreed')::boolean,false),
 coalesce((_profile->>'terms_legal_agreed')::boolean,false),10,coalesce((_profile->>'self_delivery')::boolean,false),true,
 _profile->>'policy_version',coalesce((_profile->>'policies_accepted_at')::timestamptz,now()),
 coalesce((SELECT array_agg(value) FROM jsonb_array_elements_text(coalesce(_profile->'delivery_provinces','[]'::jsonb))),'{}'::text[]))
 RETURNING * INTO s;
 token:=encode(gen_random_bytes(32),'hex');
 INSERT INTO public.wearza_seller_sessions(seller_id,token_hash,expires_at) VALUES(s.id,encode(digest(token,'sha256'),'hex'),now()+interval '30 days');
 RETURN jsonb_build_object('token',token,'seller',public.wearza_private_seller_json(s));
EXCEPTION WHEN unique_violation THEN RETURN jsonb_build_object('error','An account with this email already exists');
END $$;
CREATE OR REPLACE FUNCTION public.wearza_change_seller_password(_password text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp,extensions AS $$
BEGIN
 IF public.wearza_session_seller() IS NULL THEN RAISE EXCEPTION 'Seller login required'; END IF;
 IF length(coalesce(_password,''))<8 THEN RAISE EXCEPTION 'Password must be at least 8 characters.'; END IF;
 UPDATE public.sellers SET password_hash=crypt(_password,gen_salt('bf')),updated_at=now() WHERE id=public.wearza_session_seller();
 RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.wearza_logout() RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp,extensions AS $$
DECLARE hash text;
BEGIN
 hash:=encode(digest(coalesce(public.wearza_request_token(),''),'sha256'),'hex');
 DELETE FROM public.wearza_seller_sessions WHERE token_hash=hash; DELETE FROM public.wearza_admin_sessions WHERE token_hash=hash; RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.wearza_public_sellers() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT coalesce(jsonb_agg(public.wearza_public_seller_json(s) ORDER BY s.created_at DESC),'[]'::jsonb) FROM public.sellers s WHERE s.status='approved'
$$;
CREATE OR REPLACE FUNCTION public.wearza_public_products(_seller_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT coalesce(jsonb_agg(to_jsonb(p)||jsonb_build_object('sellers',public.wearza_public_seller_json(s)) ORDER BY p.created_at DESC),'[]'::jsonb)
 FROM public.products p JOIN public.sellers s ON s.id=p.seller_id
 WHERE p.is_active=true AND s.status='approved' AND (_seller_id IS NULL OR p.seller_id=_seller_id)
$$;
CREATE OR REPLACE FUNCTION public.wearza_public_reviews(_seller_id uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',r.id,'product_id',r.product_id,'seller_id',r.seller_id,
 'reviewer_name',r.reviewer_name,'rating',r.rating,'comment',r.comment,'created_at',r.created_at) ORDER BY r.created_at DESC),'[]'::jsonb)
 FROM public.reviews r JOIN public.sellers s ON s.id=r.seller_id WHERE r.seller_id=_seller_id AND s.status='approved'
$$;
CREATE OR REPLACE FUNCTION public.wearza_check_promo(_code text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT jsonb_build_object('code',p.code,'discount_percent',p.discount_percent,'seller_id',p.seller_id,'expires_at',p.expires_at)
 FROM public.promo_codes p WHERE upper(p.code)=upper(trim(coalesce(_code,''))) AND p.is_active=true
 AND(p.expires_at IS NULL OR p.expires_at>now()) AND(p.max_usage IS NULL OR p.usage_count<p.max_usage) LIMIT 1
$$;
CREATE OR REPLACE FUNCTION public.wearza_commission_qr() RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF public.wearza_session_seller() IS NULL AND NOT public.wearza_session_admin() THEN RAISE EXCEPTION 'Login required'; END IF;
 RETURN(SELECT value FROM public.app_settings WHERE key='commission_qr');
END $$;
INSERT INTO public.app_settings(key,value,updated_at) VALUES('admin_email','infowearzza@gmail.com',now()),
 ('admin_password_hash',crypt('12345678',gen_salt('bf')),now()) ON CONFLICT(key) DO NOTHING;
GRANT EXECUTE ON FUNCTION public.wearza_request_token() TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_session_seller() TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_session_admin() TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_can_sell() TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_seller_login(text,text) TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_admin_login(text,text) TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_signup_seller(jsonb,text) TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_change_seller_password(text) TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_logout() TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_public_sellers() TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_public_products(uuid) TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_public_reviews(uuid) TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_check_promo(text) TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.wearza_commission_qr() TO anon,authenticated,service_role;
