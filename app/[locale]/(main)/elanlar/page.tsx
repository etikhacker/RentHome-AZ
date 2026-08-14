import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/site-header";
import { PropertyCard } from "@/components/property/property-card";
import { PropertyFilters } from "@/components/property/property-filters";
import { Container } from "@/components/layout/container";
import { House, SearchX } from "lucide-react";

type SearchParams = {
  city?: string;
  min_price?: string;
  max_price?: string;
  rooms?: string;
  type?: string;
  renovated?: string;
  furnished?: string;
  elevator?: string;
  premium?: string;
};

export default async function ElanlarPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = createClient();

  const { data: cities } = await supabase
    .from("cities")
    .select("id, name")
    .order("name");

  let query = supabase
    .from("properties")
    .select(
      `id, title, price, floor, total_floors, is_premium, is_renovated,
       is_furnished, has_elevator, has_balcony, utilities_included,
       cities ( name ),
       districts ( name ),
       property_images ( url, sort_order, media_type )`
    )
    .eq("status", "tesdiqlendi")
    .order("created_at", { ascending: false });

  if (searchParams.city) query = query.eq("city_id", searchParams.city);
  if (searchParams.min_price) query = query.gte("price", Number(searchParams.min_price));
  if (searchParams.max_price) query = query.lte("price", Number(searchParams.max_price));
  if (searchParams.rooms) {
    const rooms = Number(searchParams.rooms);
    rooms >= 4 ? (query = query.gte("rooms", 4)) : (query = query.eq("rooms", rooms));
  }
  if (searchParams.renovated === "1") query = query.eq("is_renovated", true);
  if (searchParams.furnished === "1") query = query.eq("is_furnished", true);
  if (searchParams.elevator === "1") query = query.eq("has_elevator", true);
  if (searchParams.type) query = query.eq("property_type", searchParams.type);
  if (searchParams.premium === "1") query = query.eq("is_premium", true);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: properties, error } = await query;

  let favoritedIds = new Set<string>();
  if (user && properties && properties.length > 0) {
    const { data: favs } = await supabase
      .from("favorites")
      .select("property_id")
      .eq("user_id", user.id)
      .in("property_id", properties.map((p) => p.id));
    favoritedIds = new Set((favs ?? []).map((f) => f.property_id));
  }

  return (
    <>
      <SiteHeader />

      <section className="pt-8 sm:pt-10 pb-12 sm:pb-16">
        <Container>
          <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="mb-1 text-xs font-semibold uppercase tracking-[.16em] text-teal">RentHome AZ</p><h1 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Bütün elanlar</h1></div>
            <span className="text-sm text-ink-soft">{properties?.length ?? 0} elan göstərilir</span>
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            {Object.entries(searchParams).filter(([, value]) => Boolean(value)).map(([key, value]) => <span key={key} className="rounded-full bg-teal/10 px-3 py-1 text-xs font-medium text-teal-deep">{key}: {value}</span>)}
          </div>
          <PropertyFilters cities={cities ?? []} searchParams={searchParams} />

          {error && (
            <p className="text-sm text-brick">Elanları yükləyərkən xəta baş verdi.</p>
          )}

          {!error && properties?.length === 0 && (
            <div className="my-10 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center shadow-sm"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/10 text-teal"><SearchX size={28} strokeWidth={1.6} /></div><h2 className="mt-4 font-display text-xl font-semibold">Uyğun elan tapılmadı</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">Axtarış meyarlarını bir qədər genişləndir və ya bütün elanlara yenidən bax.</p><a href="/elanlar" className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-teal px-5 text-sm font-semibold text-white hover:bg-teal-deep"><House size={16} />Filterləri sıfırla</a></div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {properties?.map((p, i) => {
              const sortedImages = [...(p.property_images ?? [])].sort(
                (a, b) => a.sort_order - b.sort_order
              );
              return (
                <PropertyCard
                  key={p.id}
                  tilt={i % 2 === 0 ? "left" : "right"}
                  currentUserId={user?.id ?? null}
                  favorited={favoritedIds.has(p.id)}
                  property={{
                    id: p.id,
                    title: p.title,
                    price: p.price,
                    floor: p.floor,
                    total_floors: p.total_floors,
                    is_premium: p.is_premium,
                    is_renovated: p.is_renovated,
                    is_furnished: p.is_furnished,
                    has_elevator: p.has_elevator,
                    has_balcony: p.has_balcony,
                    utilities_included: p.utilities_included,
                    cityName: (p.cities as any)?.name,
                    districtName: (p.districts as any)?.name,
                    thumbnailUrl: sortedImages[0]?.url ?? null,
                    thumbnailType: sortedImages[0]?.media_type ?? null,
                  }}
                />
              );
            })}
          </div>
        </Container>
      </section>
    </>
  );
}