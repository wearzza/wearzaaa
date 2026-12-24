import { ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { Product } from '../../lib/supabase';
import { useCart } from '../../contexts/CartContext';
import { useState } from 'react';

export default function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const discount = product.cut_price
    ? Math.round(((product.cut_price - product.real_price) / product.cut_price) * 100)
    : 0;

  function handleAdd(e: React.MouseEvent) {
    e.stopPropagation();
    if (product.variants?.length) { onClick(); return; }
    if (!addToCart(product)) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 600);
  }

  return (
    <div
      onClick={onClick}
      className="bg-card rounded-2xl border border-border overflow-hidden cursor-pointer group flex flex-col h-full hover:border-primary/40 hover:shadow-lg transition-shadow"
    >
      <div className="relative overflow-hidden bg-muted" style={{ paddingBottom: '100%' }}>
        <img
          loading="lazy" decoding="async"
          src={product.image_urls[0] || 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=400'}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full">-{discount}%</span>
        )}
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-1">
        <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wide">
          {product.sellers?.business_name || 'Wearza Store'}
        </p>
        <h3 className="text-sm font-semibold text-foreground mb-2 leading-snug"><button onClick={e => { e.stopPropagation(); onClick(); }} className="text-left line-clamp-2 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{product.name}</button></h3>

        <div className="flex items-center gap-1 mb-2">
          <Star size={12} className="text-chart-amber" fill="currentColor" />
          <span className="text-xs text-muted-foreground">
            {product.avg_rating > 0 ? `${product.avg_rating.toFixed(1)} (${product.review_count} reviews)` : 'New listing'}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className="text-base font-black text-primary">{product.variants?.length ? 'From ' : ''}Rs. {product.real_price.toLocaleString()}</span>
          {product.cut_price > product.real_price && <span className="text-xs text-muted-foreground line-through">Rs. {product.cut_price.toLocaleString()}</span>}
        </div>

        {product.free_delivery && <p className="text-xs font-semibold text-chart-green mt-2">Free delivery</p>}
        <p className="text-xs text-muted-foreground mt-2">{product.variants?.length ? `${new Set(product.variants.map(v => v.color)).size} colors · ${new Set(product.variants.map(v => v.size)).size} sizes` : 'See product details'}</p>
        <div className="flex-1" />
        <button
          onClick={handleAdd}
          className="mt-3 w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-primary/25 bg-primary/5 text-primary hover:bg-primary/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          {product.variants?.length ? <ArrowRight size={14} /> : <ShoppingCart size={14} />} {added ? 'Added!' : product.variants?.length ? 'Choose options' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
