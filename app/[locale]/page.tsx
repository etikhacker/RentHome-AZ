import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { SiteHeader } from "@/components/layout/site-header";
import { PropertyCard } from "@/components/property/property-card";
import { Interior } from "@/components/property/interior";
import { DiscoveryState } from "@/components/property/discovery-state";
import { HeroSearch } from "@/components/property/hero-search";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, type Locale } from "@/lib/i18n/dictionary";
import { discovery } from "@/lib/i18n/discovery";
import { seedCities } from "@/lib/discovery";

const cardFields = `id, title, price, rooms, area_m2, floor, total_floors, is_premium, is_renovated,
   is_furnished, has_elevator, has_balcony, utilities_included,
   cities ( name ), districts ( name ), property_images ( url, sort_order, media_type )`;

function toCardProps(p: any) {
  const sorted = [...(p.property_images ?? [])].sort(
    (a: any, b: any) => a.sort_order - b.sort_order,
  );
  return {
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
    cityName: p.cities?.name,
    districtName: p.districts?.name,
    thumbnailUrl: sorted[0]?.url ?? null,
    thumbnailType: sorted[0]?.media_type ?? null,
  };
}

export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const copy = discovery[locale];
  const t = getDictionary(locale).home;
  const supabase = createClient();

  const [
    { data: newest, error: loadError },
    { data: premium },
    { data: cities },
    {
      data: { user },
    },
  ] = await Promise.all([
    supabase
      .from("properties")
      .select(cardFields)
      .eq("status", "tesdiqlendi")
      .order("created_at", { ascending: false })
      .limit(3)
      .abortSignal(AbortSignal.timeout(4500)),
    supabase
      .from("properties")
      .select(cardFields)
      .eq("status", "tesdiqlendi")
      .eq("is_premium", true)
      .order("created_at", { ascending: false })
      .limit(3)
      .abortSignal(AbortSignal.timeout(4500)),
    supabase
      .from("cities")
      .select("id, name, slug")
      .order("name")
      .abortSignal(AbortSignal.timeout(4500)),
    supabase.auth.getUser(),
  ]);

  const allIds = [...(newest ?? []), ...(premium ?? [])].map((p: any) => p.id);
  let favoritedIds = new Set<string>();
  if (user && allIds.length > 0) {
    const { data: favs } = await supabase
      .from("favorites")
      .select("property_id")
      .eq("user_id", user.id)
      .in("property_id", allIds);
    favoritedIds = new Set((favs ?? []).map((f) => f.property_id));
  }

  function group(title: string, items: typeof newest, featured = false) {
    if (featured && !items?.length) return null;
    return (
      <section className="rh-group">
        <div className="rh-heading">
          <h2>{title}</h2>
          <Link href={featured ? "/elanlar?premium=1" : "/elanlar"}>
            {copy.all} <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
        {items?.length ? (
          <div className="rh-grid">
            {items.map((p) => (
              <PropertyCard
                key={p.id}
                property={toCardProps(p)}
                currentUserId={user?.id ?? null}
                favorited={favoritedIds.has(p.id)}
              />
            ))}
          </div>
        ) : (
          <DiscoveryState locale={locale} failed={!!loadError} />
        )}
      </section>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="rh-page">
        <section aria-label={copy.select}>
          <Interior locale={locale} />
          <HeroSearch cities={cities ?? seedCities} locale={locale} />
        </section>
        {group(t.newest, newest)}
        {group(t.premium, premium, true)}
        <section className="rh-owner">
          <div>
            <h2>{copy.landlord}</h2>
            <p>{copy.ownerText}</p>
          </div>
          <Link href="/elaqe">
            {copy.post} <ArrowUpRight size={18} />
          </Link>
        </section>
        <footer className="rh-foot">
          <span>© {new Date().getFullYear()} RentHome AZ</span>
          <Link href="/haqqimizda">{getDictionary(locale).nav.how}</Link>
          <Link href="/elaqe">{getDictionary(locale).nav.contact}</Link>
        </footer>
      </main>
    </>
  );
}
