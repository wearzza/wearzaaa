import { useEffect, useState } from 'react';
import { supabase, Product, Seller, Banner } from '../../lib/supabase';
import ProductCard from './ProductCard';
import SearchResults from './SearchResults';
import { useCategories, searchProducts } from '../../lib/catalog';
import { loadPublicProducts, loadPublicSellers } from '../../lib/storefront';
import fashionImage from '../../assets/wearza-fashion.asset.json';
import { Shield, PackageCheck, Truck, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';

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
        <section aria-label="Discover your style" className="fashion-banner rounded-3xl overflow-hidden border border-border">
          <div className="fashion-banner-copy relative z-10 p-6 sm:p-10 lg:p-12">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase text-primary mb-5"><Sparkles size={15} /> The Wearza edit</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-foreground leading-[1.06]">Everyday looks.<br /><span className="text-primary">Extraordinary you.</span></h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-5 max-w-sm leading-relaxed">Discover your next favorite from Nepal’s shops. Your colors. Your fit. Your style.</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <a href="#browse-products" className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground font-bold text-sm px-5 py-3.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary shadow-lg shadow-primary/20">Discover the collection <ArrowRight size={17} /></a>
              <a href="#shop-categories" className="inline-flex items-center gap-2 rounded-xl bg-card/90 border border-border text-foreground font-semibold text-sm px-5 py-3.5">Find your style <ChevronRight size={16} /></a>
            </div>
            <p className="text-xs text-muted-foreground mt-6">Choose your size & color · Check real stock · Pay on delivery</p>
          </div>
          <div className="fashion-banner-art"><img src={fashionImage.url} alt="Everyday fashion inspiration in warm neutral colors" width="1536" height="1024" fetchPriority="high" className="w-full h-full object-cover" /></div>
        </section>
        <div className="grid grid-cols-1 sm:grid-cols-3 bg-card rounded-2xl border border-border mt-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
          {[{ icon: Shield, title: 'Shop with confidence', text: 'Discover verified shops' }, { icon: Truck, title: 'Cash on delivery', text: 'Check your shop’s delivery coverage' }, { icon: PackageCheck, title: 'Stay in the loop', text: 'Track orders without an account' }].map(item => <div key={item.title} className="flex gap-3 items-center px-5 py-4"><span className="rounded-xl bg-primary/10 p-2.5 text-primary"><item.icon size={20} /></span><div><p className="font-bold text-sm text-foreground">{item.title}</p><p className="text-xs text-muted-foreground mt-0.5">{item.text}</p></div></div>)}
        </div>
        {banner && <button onClick={() => onCategoryClick(banner.button_link || 'women')} className="mt-4 w-full rounded-2xl bg-foreground text-primary-foreground text-left p-5 sm:p-6 flex items-center justify-between gap-4 overflow-hidden relative">{banner.image_url && <img src={banner.image_url} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-20" />}<span className="relative"><span className="block font-bold text-xl">{banner.title}</span>{banner.subtitle && <span className="block text-sm mt-1">{banner.subtitle}</span>}</span><span className="relative text-sm font-bold flex items-center gap-1 shrink-0">{banner.button_text || 'Explore'}<ChevronRight size={16} /></span></button>}
      </div>

      <section id="shop-categories" aria-label="Shop by category" className="max-w-7xl mx-auto px-4 mt-6">
        <h2 className="text-lg font-bold text-foreground mb-3">A style for every side of you</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {cats.map(cat => <button key={cat.slug} onClick={() => onCategoryClick(cat.slug)} className="group flex flex-col items-start gap-3 rounded-2xl border border-border bg-card px-4 py-5 text-sm font-bold text-foreground hover:border-primary hover:bg-primary/5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><span aria-hidden="true" className="text-3xl rounded-xl bg-muted p-3">{cat.icon || '🏷️'}</span><span className="flex items-center justify-between w-full">{cat.label}<ChevronRight size={14} className="text-muted-foreground group-hover:text-primary" /></span></button>)}
        </div>
      </section>

      {/* Featured */}
      <div id="browse-products" className="max-w-7xl mx-auto px-4 mt-7 scroll-mt-48">
        <div className="flex items-center justify-between mb-4">
          <div><h2 className="text-lg font-bold text-foreground">Explore products</h2><p className="text-xs text-muted-foreground mt-1">Find a new favorite. Make it yours.</p></div>
          <a href="#shop-categories" className="text-sm font-semibold flex items-center gap-1 text-primary">Browse categories <ChevronRight size={14} /></a>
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
