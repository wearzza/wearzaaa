CREATE OR REPLACE FUNCTION public.wearza_add_review(_product_id uuid,_reviewer_name text,_rating integer,_comment text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE p public.products%ROWTYPE; r public.reviews%ROWTYPE; totals record;
BEGIN
 IF length(trim(coalesce(_reviewer_name,'')))<1 OR length(trim(coalesce(_reviewer_name,'')))>80 THEN RAISE EXCEPTION 'Enter a reviewer name up to 80 characters.'; END IF;
 IF _rating IS NULL OR _rating<1 OR _rating>5 THEN RAISE EXCEPTION 'Rating must be between 1 and 5.'; END IF;
 IF length(trim(coalesce(_comment,'')))<1 OR length(trim(coalesce(_comment,'')))>2000 THEN RAISE EXCEPTION 'Enter a review up to 2000 characters.'; END IF;
 SELECT * INTO p FROM public.products WHERE id=_product_id AND is_active=true FOR SHARE;
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.sellers s WHERE s.id=p.seller_id AND s.status='approved') THEN RAISE EXCEPTION 'This product is unavailable.'; END IF;
 INSERT INTO public.reviews(product_id,seller_id,reviewer_name,rating,comment) VALUES(p.id,p.seller_id,trim(_reviewer_name),_rating,trim(_comment)) RETURNING * INTO r;
 SELECT coalesce(avg(rating),0)::numeric(3,1) AS average_rating,count(*) AS total_reviews INTO totals FROM public.reviews WHERE product_id=p.id;
 UPDATE public.products SET avg_rating=totals.average_rating,review_count=totals.total_reviews,updated_at=now() WHERE id=p.id;
 RETURN jsonb_build_object('id',r.id,'product_id',r.product_id,'seller_id',r.seller_id,'reviewer_name',r.reviewer_name,'rating',r.rating,'comment',r.comment,'created_at',r.created_at);
END $$;
GRANT EXECUTE ON FUNCTION public.wearza_add_review(uuid,text,integer,text) TO anon,authenticated,service_role;
