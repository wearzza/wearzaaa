import { Store, Shield, ArrowRight } from 'lucide-react';

interface Props {
  onSellerLogin: () => void;
  onAdminLogin: () => void;
}

export default function Footer({ onSellerLogin, onAdminLogin }: Props) {
  return (
    <footer className="bg-card border-t border-border mt-8">
      <div className="max-w-7xl mx-auto px-4 py-7">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <img src="/assets/images/f5843efc-6c3d-47ff-b16f-26605943a43c.png" alt="Wearza" className="h-8 object-contain" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4 max-w-sm">
              Wearza is Nepal's verified fashion marketplace. Shop from trusted sellers with Cash on Delivery.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-foreground mb-3 text-sm">For Sellers</h3>
            <button onClick={onSellerLogin} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-2">
              <Store size={14} /> Seller Signup / Login <ArrowRight size={12} />
            </button>
            <p className="text-xs text-muted-foreground">Join Wearza as a verified seller</p>
          </div>

          <div>
            <h3 className="font-bold text-foreground mb-3 text-sm">Admin</h3>
            <button onClick={onAdminLogin} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-muted-foreground transition-colors">
              <Shield size={12} /> Admin Login
            </button>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">© 2026 Wearza. All rights reserved.</p>
          <p className="text-xs text-muted-foreground">Verified Fashion Stores in Nepal</p>
        </div>
      </div>
    </footer>
  );
}
