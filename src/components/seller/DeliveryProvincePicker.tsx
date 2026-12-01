import { PROVINCES } from '../../lib/nepalLocations';

export default function DeliveryProvincePicker({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  return <fieldset className="border-y border-border py-4 text-foreground">
    <legend className="font-bold text-sm">Delivery provinces · choose at least one</legend>
    <p className="text-sm text-muted-foreground mb-3">I commit to arrange delivery throughout each selected province. Wearza does not arrange delivery.</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {PROVINCES.map(province => <label key={province} className="flex items-center gap-3 py-2 text-sm cursor-pointer">
        <input type="checkbox" className="w-4 h-4 accent-primary" checked={value.includes(province)} onChange={e => onChange(e.target.checked ? [...value, province] : value.filter(p => p !== province))} />{province}
      </label>)}
    </div>
    {value.length === 0 && <p className="text-xs text-destructive mt-2">At least one delivery province is required.</p>}
  </fieldset>;
}