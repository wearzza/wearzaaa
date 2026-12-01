import { ShieldCheck } from 'lucide-react';
import { POLICY_VERSION, REFUND_POLICY, SELLER_TC, POLICY_NOTICE } from '../../lib/sellerPolicies';
import { useState } from 'react';
import { useSeller } from '../../contexts/SellerContext';
import { supabase } from '../../lib/supabase';
import { validDeliveryProvinces } from '../../lib/deliveryCoverage';
import DeliveryProvincePicker from './DeliveryProvincePicker';
import Button from '../ui/Button';

export default function SellerRules() {
  const { seller, setSeller } = useSeller();
  const [coverage, setCoverage] = useState<string[]>(seller?.delivery_provinces || []);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save() {
    if (!seller || !accepted || !validDeliveryProvinces(coverage)) return;
    setBusy(true); setMessage('');
    try {
      const { data, error } = await supabase.from('sellers').update({ delivery_provinces: coverage, policy_version: POLICY_VERSION, policies_accepted_at: new Date().toISOString(), terms_agreed: true, refund_policy_agreed: true, self_delivery: true }).eq('id', seller.id).select('*').single();
      if (error || !data) throw new Error(error?.message || 'Delivery coverage was not saved.');
      setSeller(data); setMessage('Delivery provinces and policy acceptance saved.'); setAccepted(false);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="max-w-3xl mx-auto text-foreground">
    <header className="border-b border-border pb-5 mb-5"><ShieldCheck className="text-primary mb-3" size={28} /><h1 className="analytics-title">Seller rules & policies</h1><p className="text-sm text-muted-foreground mt-2">Wearza · Effective {POLICY_VERSION} · 10% platform commission</p></header>
    {[{ title: 'Seller responsibilities', rules: SELLER_TC }, { title: 'Returns & refunds', rules: REFUND_POLICY }].map(section => <section key={section.title} className="mb-8"><h2 className="font-bold text-lg mb-4">{section.title}</h2><ol className="space-y-4">{section.rules.map((rule, i) => <li key={rule} className="flex gap-3 text-sm leading-relaxed"><span className="text-primary font-bold shrink-0 w-6">{i + 1}.</span><span>{rule}</span></li>)}</ol></section>)}
    <p className="text-sm text-muted-foreground mb-6">{POLICY_NOTICE}</p>
    <DeliveryProvincePicker value={coverage} onChange={setCoverage} />
    <label className="flex gap-3 items-start my-4 text-sm"><input type="checkbox" className="mt-1 w-4 h-4 accent-primary" checked={accepted} onChange={e => setAccepted(e.target.checked)} /><span>I accept the seller responsibilities and return/refund policies ({POLICY_VERSION}) and commit to arranging delivery throughout my selected provinces.</span></label>
    <Button disabled={busy || !accepted || !validDeliveryProvinces(coverage)} onClick={save}>{busy ? 'Saving…' : 'Save delivery & accept policies'}</Button>
    {message && <p role="status" className="text-sm mt-3">{message}</p>}
  </div>;
}