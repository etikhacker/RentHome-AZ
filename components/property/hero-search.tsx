import { MapPin, Search, SlidersHorizontal } from "lucide-react";

type Props = { cities: { id: string; name: string }[] | null; labels: { city: string; allCities: string; rooms: string; anyRooms: string; search: string; propertyType: string; all: string } };
export function HeroSearch({ cities, labels }: Props) {
  return <form action="/elanlar" className="mt-7 rounded-2xl border border-line bg-white p-3.5 shadow-[0_18px_45px_-30px_rgba(23,56,50,.5)] sm:p-4">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-[1.2fr_.8fr_auto] md:items-end">
      <div><label className="mb-1.5 block text-xs font-semibold text-ink-soft">{labels.city}</label><div className="relative"><MapPin size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-teal" /><select name="city" className="h-11 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm"><option value="">{labels.allCities}</option>{cities?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div></div>
      <div><label className="mb-1.5 block text-xs font-semibold text-ink-soft">{labels.rooms}</label><select name="rooms" className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm"><option value="">{labels.anyRooms}</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4+</option></select></div>
      <button className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brick px-5 text-sm font-semibold text-white transition-colors hover:bg-brick-deep"><Search size={17} />{labels.search}</button>
    </div>
    <details className="mt-3 border-t border-line pt-3"><summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-medium text-ink-soft"><SlidersHorizontal size={15} />Ətraflı filterlər</summary><div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"><input name="min_price" type="number" placeholder="Min qiymət (₼)" className="h-11 rounded-lg border border-line bg-surface px-3 text-sm" /><input name="max_price" type="number" placeholder="Max qiymət (₼)" className="h-11 rounded-lg border border-line bg-surface px-3 text-sm" /><select name="type" className="h-11 rounded-lg border border-line bg-surface px-3 text-sm"><option value="">{labels.propertyType}</option><option value="menzil">Mənzil</option><option value="heyet_evi">Həyət evi</option><option value="ofis">Ofis</option></select></div></details>
  </form>;
}
