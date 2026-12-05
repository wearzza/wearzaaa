DROP POLICY IF EXISTS sellers_delete ON public.sellers;
DROP POLICY IF EXISTS sellers_insert ON public.sellers;
DROP POLICY IF EXISTS sellers_select ON public.sellers;
DROP POLICY IF EXISTS sellers_update ON public.sellers;
CREATE POLICY sellers_select_private ON public.sellers FOR SELECT TO anon,authenticated USING(id=public.wearza_session_seller() OR public.wearza_session_admin());
CREATE POLICY sellers_update_private ON public.sellers FOR UPDATE TO anon,authenticated USING(id=public.wearza_session_seller() OR public.wearza_session_admin()) WITH CHECK(id=public.wearza_session_seller() OR public.wearza_session_admin());
CREATE POLICY sellers_delete_admin ON public.sellers FOR DELETE TO anon,authenticated USING(public.wearza_session_admin());

DROP POLICY IF EXISTS products_delete ON public.products;
DROP POLICY IF EXISTS products_insert ON public.products;
DROP POLICY IF EXISTS products_select ON public.products;
DROP POLICY IF EXISTS products_update ON public.products;
CREATE POLICY products_select_scoped ON public.products FOR SELECT TO anon,authenticated USING((is_active=true AND EXISTS(SELECT 1 FROM public.sellers s WHERE s.id=seller_id AND s.status='approved')) OR(seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY products_insert_seller ON public.products FOR INSERT TO anon,authenticated WITH CHECK(seller_id=public.wearza_session_seller() AND public.wearza_can_sell());
CREATE POLICY products_update_scoped ON public.products FOR UPDATE TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin()) WITH CHECK((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY products_delete_scoped ON public.products FOR DELETE TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());

DROP POLICY IF EXISTS orders_delete ON public.orders;
DROP POLICY IF EXISTS orders_insert ON public.orders;
DROP POLICY IF EXISTS orders_select ON public.orders;
DROP POLICY IF EXISTS orders_update ON public.orders;
CREATE POLICY orders_select_private ON public.orders FOR SELECT TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY orders_update_private ON public.orders FOR UPDATE TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin()) WITH CHECK((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY orders_delete_admin ON public.orders FOR DELETE TO anon,authenticated USING(public.wearza_session_admin());

DROP POLICY IF EXISTS order_items_delete ON public.order_items;
DROP POLICY IF EXISTS order_items_insert ON public.order_items;
DROP POLICY IF EXISTS order_items_select ON public.order_items;
DROP POLICY IF EXISTS order_items_update ON public.order_items;
CREATE POLICY order_items_select_private ON public.order_items FOR SELECT TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY order_items_update_private ON public.order_items FOR UPDATE TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin()) WITH CHECK((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY order_items_delete_admin ON public.order_items FOR DELETE TO anon,authenticated USING(public.wearza_session_admin());

DROP POLICY IF EXISTS reviews_delete ON public.reviews;
DROP POLICY IF EXISTS reviews_insert ON public.reviews;
DROP POLICY IF EXISTS reviews_select ON public.reviews;
DROP POLICY IF EXISTS reviews_update ON public.reviews;
CREATE POLICY reviews_select_private ON public.reviews FOR SELECT TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY reviews_update_private ON public.reviews FOR UPDATE TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin()) WITH CHECK((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY reviews_delete_private ON public.reviews FOR DELETE TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());

DROP POLICY IF EXISTS categories_delete ON public.categories;
DROP POLICY IF EXISTS categories_insert ON public.categories;
DROP POLICY IF EXISTS categories_select ON public.categories;
DROP POLICY IF EXISTS categories_update ON public.categories;
CREATE POLICY categories_select_scoped ON public.categories FOR SELECT TO anon,authenticated USING(is_active=true OR created_by_seller=public.wearza_session_seller() OR public.wearza_session_admin());
CREATE POLICY categories_insert_seller ON public.categories FOR INSERT TO anon,authenticated WITH CHECK(created_by_seller=public.wearza_session_seller() AND public.wearza_can_sell());
CREATE POLICY categories_update_admin ON public.categories FOR UPDATE TO anon,authenticated USING(public.wearza_session_admin()) WITH CHECK(public.wearza_session_admin());
CREATE POLICY categories_delete_admin ON public.categories FOR DELETE TO anon,authenticated USING(public.wearza_session_admin());

DROP POLICY IF EXISTS promo_codes_delete ON public.promo_codes;
DROP POLICY IF EXISTS promo_codes_insert ON public.promo_codes;
DROP POLICY IF EXISTS promo_codes_select ON public.promo_codes;
DROP POLICY IF EXISTS promo_codes_update ON public.promo_codes;
CREATE POLICY promo_codes_select_private ON public.promo_codes FOR SELECT TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY promo_codes_insert_seller ON public.promo_codes FOR INSERT TO anon,authenticated WITH CHECK(seller_id=public.wearza_session_seller() AND public.wearza_can_sell());
CREATE POLICY promo_codes_update_private ON public.promo_codes FOR UPDATE TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin()) WITH CHECK((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY promo_codes_delete_private ON public.promo_codes FOR DELETE TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());

DROP POLICY IF EXISTS banners_delete ON public.banners;
DROP POLICY IF EXISTS banners_insert ON public.banners;
DROP POLICY IF EXISTS banners_select ON public.banners;
DROP POLICY IF EXISTS banners_update ON public.banners;
CREATE POLICY banners_select_scoped ON public.banners FOR SELECT TO anon,authenticated USING(is_active=true OR public.wearza_session_admin());
CREATE POLICY banners_insert_admin ON public.banners FOR INSERT TO anon,authenticated WITH CHECK(public.wearza_session_admin());
CREATE POLICY banners_update_admin ON public.banners FOR UPDATE TO anon,authenticated USING(public.wearza_session_admin()) WITH CHECK(public.wearza_session_admin());
CREATE POLICY banners_delete_admin ON public.banners FOR DELETE TO anon,authenticated USING(public.wearza_session_admin());

DROP POLICY IF EXISTS notifications_delete ON public.notifications;
DROP POLICY IF EXISTS notifications_insert ON public.notifications;
DROP POLICY IF EXISTS notifications_select ON public.notifications;
DROP POLICY IF EXISTS notifications_update ON public.notifications;
CREATE POLICY notifications_select_private ON public.notifications FOR SELECT TO anon,authenticated USING(seller_id=public.wearza_session_seller() OR(seller_id IS NULL AND public.wearza_session_seller() IS NOT NULL) OR public.wearza_session_admin());
CREATE POLICY notifications_insert_admin ON public.notifications FOR INSERT TO anon,authenticated WITH CHECK(public.wearza_session_admin());
CREATE POLICY notifications_update_private ON public.notifications FOR UPDATE TO anon,authenticated USING(seller_id=public.wearza_session_seller() OR public.wearza_session_admin()) WITH CHECK(seller_id=public.wearza_session_seller() OR public.wearza_session_admin());
CREATE POLICY notifications_delete_private ON public.notifications FOR DELETE TO anon,authenticated USING(seller_id=public.wearza_session_seller() OR public.wearza_session_admin());

DROP POLICY IF EXISTS commission_payments_all ON public.commission_payments;
DROP POLICY IF EXISTS cp_all ON public.commission_payments;
CREATE POLICY commission_payments_select_private ON public.commission_payments FOR SELECT TO anon,authenticated USING((seller_id=public.wearza_session_seller() AND public.wearza_can_sell()) OR public.wearza_session_admin());
CREATE POLICY commission_payments_insert_seller ON public.commission_payments FOR INSERT TO anon,authenticated WITH CHECK(seller_id=public.wearza_session_seller() AND public.wearza_can_sell() AND status='pending' AND reviewed_at IS NULL);
CREATE POLICY commission_payments_update_admin ON public.commission_payments FOR UPDATE TO anon,authenticated USING(public.wearza_session_admin()) WITH CHECK(public.wearza_session_admin());
CREATE POLICY commission_payments_delete_admin ON public.commission_payments FOR DELETE TO anon,authenticated USING(public.wearza_session_admin());

DROP POLICY IF EXISTS as_all ON public.app_settings;
CREATE POLICY app_settings_select_admin ON public.app_settings FOR SELECT TO anon,authenticated USING(public.wearza_session_admin());
CREATE POLICY app_settings_insert_admin ON public.app_settings FOR INSERT TO anon,authenticated WITH CHECK(public.wearza_session_admin());
CREATE POLICY app_settings_update_admin ON public.app_settings FOR UPDATE TO anon,authenticated USING(public.wearza_session_admin()) WITH CHECK(public.wearza_session_admin());
CREATE POLICY app_settings_delete_admin ON public.app_settings FOR DELETE TO anon,authenticated USING(public.wearza_session_admin());

DROP POLICY IF EXISTS otp_codes_delete ON public.otp_codes;
DROP POLICY IF EXISTS otp_codes_insert ON public.otp_codes;
DROP POLICY IF EXISTS otp_codes_select ON public.otp_codes;
DROP POLICY IF EXISTS otp_codes_update ON public.otp_codes;
REVOKE ALL ON public.otp_codes FROM anon,authenticated;
GRANT ALL ON public.otp_codes TO service_role;

CREATE OR REPLACE FUNCTION public.wearza_protect_seller_update() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
BEGIN
 IF public.wearza_session_admin() THEN RETURN NEW; END IF;
 IF OLD.id=public.wearza_session_seller() AND(NEW.status IS DISTINCT FROM OLD.status OR NEW.commission_rate IS DISTINCT FROM OLD.commission_rate OR NEW.password_hash IS DISTINCT FROM OLD.password_hash OR NEW.shop_slug IS DISTINCT FROM OLD.shop_slug) THEN
 RAISE EXCEPTION 'This seller account field can only be changed through an authorised account action.'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS wearza_protect_seller_update ON public.sellers;
CREATE TRIGGER wearza_protect_seller_update BEFORE UPDATE ON public.sellers FOR EACH ROW EXECUTE FUNCTION public.wearza_protect_seller_update();
