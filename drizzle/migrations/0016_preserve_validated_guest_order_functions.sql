ALTER FUNCTION public.wearza_place_order(jsonb,uuid,jsonb,text,text) SECURITY DEFINER;
ALTER FUNCTION public.wearza_place_order(jsonb,uuid,jsonb,text,text) SET search_path=public,pg_temp;
ALTER FUNCTION public.wearza_cancel_customer_order(uuid,text,text,text) SECURITY DEFINER;
ALTER FUNCTION public.wearza_cancel_customer_order(uuid,text,text,text) SET search_path=public,pg_temp;
