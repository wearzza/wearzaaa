import { supabase, type Product, type Review, type Seller } from './supabase';

export async function loadPublicProducts(sellerId?: string): Promise<Product[]> {
  const { data, error } = await supabase.rpc('wearza_public_products', { _seller_id: sellerId || null });
  if (error) throw error;
  return (data || []) as Product[];
}

export async function loadPublicSellers(): Promise<Seller[]> {
  const { data, error } = await supabase.rpc('wearza_public_sellers');
  if (error) throw error;
  return (data || []) as Seller[];
}

export async function loadPublicReviews(sellerId: string): Promise<Review[]> {
  const { data, error } = await supabase.rpc('wearza_public_reviews', { _seller_id: sellerId });
  if (error) throw error;
  return ((data || []) as Review[]).slice(0, 20);
}

export async function submitPublicReview(productId: string, reviewerName: string, rating: number, comment: string): Promise<Review> {
  const { data, error } = await supabase.rpc('wearza_add_review', {
    _product_id: productId, _reviewer_name: reviewerName, _rating: rating, _comment: comment,
  });
  if (error || !data) throw new Error(error?.message || 'Could not submit the review.');
  return data as Review;
}

export async function checkPublicPromo(code: string) {
  const { data, error } = await supabase.rpc('wearza_check_promo', { _code: code });
  if (error) throw error;
  return data as { code: string; discount_percent: number; seller_id?: string; expires_at?: string } | null;
}
