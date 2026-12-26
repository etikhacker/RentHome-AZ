import { SiteHeader } from "@/components/layout/site-header";
import { PropertyCard } from "@/components/property/property-card";
import { createClient } from "@/lib/supabase/server";
import { HeroSearch } from "@/components/property/hero-search";
import { DiscoveryState } from "@/components/property/discovery-state";
import { getLocale } from "next-intl/server";
import { discovery } from "@/lib/i18n/discovery";
import type { Locale } from "@/lib/i18n/dictionary";
import { normalize, seedCities } from "@/lib/discovery";

export default async function ElanlarPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const locale = (await getLocale()) as Locale;
  const t = discovery[locale];
  const supabase = createClient();

  const { data: cities } = await supabase
    .from("cities")
    .select("id, name, slug")
    .order("name")
    .abortSignal(AbortSignal.timeout(4500));

  const choices = cities ?? seedCities;
  const selected = normalize(searchParams, choices);
  const cityId =
    selected.city && cities?.find((c) => c.slug === selected.city || c.id === selected.city)?.id;
  const invalid = Number(selected.min_price) > Number(selected.max_price);
  let query = supabase
    .from("properties")
    .select(
      `id, title, price, rooms, area_m2, floor, total_floors, is_premium, is_renovated,
       is_furnished, has_elevator, has_balcony, utilities_included,
       cities ( name ),
       districts ( name ),
       property_images ( url, sort_order, media_type )`,
    )
    .eq("status", "tesdiqlendi");
  if (selected.sort) query = query.order("price", { ascending: selected.sort === "asc" });
  query = query.order("created_at", { ascending: false });

  if (cityId) query = query.eq("city_id", cityId);
  if (selected.min_price) query = query.gte("price", Number(selected.min_price));
  if (selected.max_price) query = query.lte("price", Number(selected.max_price));
  if (selected.rooms) {
    const rooms = Number(selected.rooms);
    query = rooms >= 4 ? query.gte("rooms", 4) : query.eq("rooms", rooms);
  }
  if (selected.renovated === "1") query = query.eq("is_renovated", true);
  if (selected.furnished === "1") query = query.eq("is_furnished", true);
  if (selected.elevator === "1") query = query.eq("has_elevator", true);
  if (selected.balcony) query = query.eq("has_balcony", true);
  if (selected.utilities) query = query.eq("utilities_included", true);
  if (selected.type) query = query.eq("property_type", selected.type);
  if (selected.premium === "1") query = query.eq("is_premium", true);

  const [
    {
      data: { user },
    },
    { data: properties, error },
  ] = await Promise.all([
    supabase.auth.getUser(),
    invalid || (selected.city && !cityId)
      ? Promise.resolve({ data: null, error: true })
      : query.abortSignal(AbortSignal.timeout(4500)),
  ]);

  let favoritedIds = new Set<string>();
  if (user && properties && properties.length > 0) {
    const { data: favs } = await supabase
      .from("favorites")
      .select("property_id")
      .eq("user_id", user.id)
      .in(
        "property_id",
        properties.map((p) => p.id),
      );
    favoritedIds = new Set((favs ?? []).map((f) => f.property_id));
  }

  return (
    <>
      <SiteHeader />
      <main className="rh-page rh-results">
        <div className="rh-heading">
          <h1>
            {t.results}
            {!error && !invalid && <small> ({properties?.length ?? 0})</small>}
          </h1>
        </div>
        <HeroSearch
          key={JSON.stringify(selected)}
          cities={choices}
          locale={locale}
          filters={selected}
        />
        {invalid ? (
          <p role="alert" className="rh-error">
            {t.invalid}
          </p>
        ) : !properties?.length ? (
          <DiscoveryState locale={locale} failed={!!error} filters={selected} />
        ) : (
          <div className="rh-grid">
            {properties?.map((p) => {
              const sortedImages = [...(p.property_images ?? [])].sort(
                (a, b) => a.sort_order - b.sort_order,
              );
              return (
                <PropertyCard
                  key={p.id}
                  currentUserId={user?.id ?? null}
                  favorited={favoritedIds.has(p.id)}
                  property={{
                    id: p.id,
                    title: p.title,
                    price: p.price,
                    rooms: p.rooms,
                    area_m2: p.area_m2,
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
        )}
      </main>
    </>
  );
}
