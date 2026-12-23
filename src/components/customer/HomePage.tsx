import { useEffect, useState } from 'react';
import { supabase, Product, Seller, Banner } from '../../lib/supabase';
import ProductCard from './ProductCard';
import SearchResults from './SearchResults';
import { useCategories, searchProducts } from '../../lib/catalog';
import { loadPublicProducts, loadPublicSellers } from '../../lib/storefront';
import { Shield, PackageCheck, Truck, ChevronRight, ArrowRight } from 'lucide-react';

interface Props {
  onProductClick: (p: Product) => void;
  onCategoryClick: (c: string) => void;
  searchQuery: string;
  onShopClick?: (s: Seller) => void;
}

export default function HomePage({ onProductClick, onCategoryClick, searchQuery, onShopClick }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [loading, setLoading] = useState(true);
  const cats = useCategories();
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setLoadError(false);
      try {
      const [p, s, b] = await Promise.all([
        loadPublicProducts(),
        loadPublicSellers(),
        supabase.from('banners').select('*').eq('is_active', true).order('sort_order', { ascending: true }).limit(1).maybeSingle(),
      ]);
      setProducts(searchQuery ? p : p.slice(0, 60));
      setSellers(s.slice(0, 12));
      setBanner(b.data as Banner || null);
      } catch { setLoadError(true); } finally { setLoading(false); }
    }
    load();
  }, [!!searchQuery]);

  const filtered = searchQuery ? searchProducts(products, searchQuery, cats) : products;

  if (loadError) return <div role="alert" className="max-w-7xl mx-auto p-8 text-center">Could not load products. <button className="text-primary font-bold" onClick={() => window.location.reload()}>Try again</button></div>;

  if (searchQuery) {
    return <SearchResults key={searchQuery} query={searchQuery} products={products} cats={cats} loading={loading} onProductClick={onProductClick} />;
  }

  const featured = filtered.slice(0, 10);
  const budgetDeals = filtered.filter(p => p.category === 'budget').slice(0, 5);

  return (
    <div className="pb-8">
      <div className="max-w-7xl mx-auto px-4 pt-5">
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-widest uppercase text-primary mb-2">Your style. Your choice.</p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">Find your next everyday favorite.</h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-3">Explore clothing from Nepal’s shops. Choose your size, check the stock, and pay when it arrives.</p>
            <a href="#browse-products" className="inline-flex items-center gap-2 mt-5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm px-5 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Explore products <ArrowRight size={16} /></a>
          </div>
          <div className="sm:w-60 shrink-0 rounded-xl bg-muted/70 p-4 space-y-4">
            {[{ icon: Shield, title: 'Verified shops', text: 'Know who you’re buying from' }, { icon: Truck, title: 'Pay on delivery', text: 'Cash on Delivery available' }, { icon: PackageCheck, title: 'Track your order', text: 'No account needed' }].map(item => <div key={item.title} className="flex gap-3 items-start"><item.icon size={19} className="text-primary shrink-0 mt-0.5" /><div><p className="font-semibold text-sm text-foreground">{item.title}</p><p className="text-xs text-muted-foreground mt-0.5">{item.text}</p></div></div>)}
          </div>
        </section>
        {banner && <button onClick={() => onCategoryClick(banner.button_link || 'women')} className="mt-3 w-full rounded-xl bg-primary/5 border border-primary/15 text-left p-4 flex items-center justify-between gap-4"><span><span className="block font-semibold text-foreground">{banner.title}</span>{banner.subtitle && <span className="text-sm text-muted-foreground">{banner.subtitle}</span>}</span><span className="text-sm font-semibold text-primary flex items-center gap-1 shrink-0">{banner.button_text || 'Explore'}<ChevronRight size={16} /></span></button>}
      </div>

      <section aria-label="Shop by category" className="max-w-7xl mx-auto px-4 mt-6">
        <h2 className="text-lg font-bold text-foreground mb-3">What are you looking for?</h2>
        <div className="flex flex-wrap gap-2">
          {cats.map(cat => <button key={cat.slug} onClick={() => onCategoryClick(cat.slug)} className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground hover:border-primary hover:bg-primary/5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><span aria-hidden="true">{cat.icon || '🏷️'}</span>{cat.label}<ChevronRight size={14} className="text-muted-foreground" /></button>)}
        </div>
      </section>

      {/* Featured */}
      <div id="browse-products" className="max-w-7xl mx-auto px-4 mt-7 scroll-mt-48">
        <div className="flex items-center justify-between mb-4">
          <div><h2 className="text-lg font-bold text-foreground">Explore products</h2><p className="text-xs text-muted-foreground mt-1">Clear prices. Real options. Find what fits you.</p></div>
          <button onClick={() => onCategoryClick('men')} className="text-sm font-semibold flex items-center gap-1 text-primary">See all <ChevronRight size={14} /></button>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {Array.from({ length: 10 }).map((_, i) => <div key={i} className="bg-muted rounded-2xl animate-pulse" style={{ paddingBottom: '120%' }} />)}
          </div>
        ) : featured.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="font-medium">No products yet</p>
            <p className="text-sm mt-1">New listings will appear here. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {featured.map(p => <ProductCard key={p.id} product={p} onClick={() => onProductClick(p)} />)}
          </div>
        )}
      </div>

      {/* Verified Stores */}
      {sellers.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 mt-8">
          <h2 className="text-lg font-bold text-foreground mb-4">Verified Stores</h2>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
            {sellers.map(s => (
              <button key={s.id} onClick={() => onShopClick?.(s)} className="flex-shrink-0 w-40 bg-card rounded-2xl p-4 text-center border border-border hover:border-primary transition-colors">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-3 overflow-hidden bg-muted flex items-center justify-center">
                  {s.shop_logo_url ? <img src={s.shop_logo_url} alt={s.business_name} className="w-full h-full object-cover" /> : <span className="text-2xl font-bold text-muted-foreground">{s.business_name[0]}</span>}
                </div>
                <p className="text-sm font-bold text-foreground line-clamp-1">{s.business_name}</p>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{s.shop_location}</p>
                <span className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-chart-green"><Shield size={10} /> Verified</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Budget Deals */}
      {budgetDeals.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-foreground">Budget Deals</h2>
            <button onClick={() => onCategoryClick('budget')} className="text-sm font-semibold flex items-center gap-1 text-primary">See all <ChevronRight size={14} /></button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {budgetDeals.map(p => <ProductCard key={p.id} product={p} onClick={() => onProductClick(p)} />)}
          </div>
        </div>
      )}
    </div>
  );
}
