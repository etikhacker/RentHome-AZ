import type { Locale } from "./i18n/dictionary";
import { getDictionary } from "./i18n/dictionary";
import { discovery } from "./i18n/discovery";

export type City = { id: string; name: string; slug?: string };
export const types = ["menzil", "heyet_evi", "ofis"];
export const flags = [
  "renovated",
  "furnished",
  "elevator",
  "balcony",
  "utilities",
  "premium",
] as const;
export const sorts = ["new", "asc", "desc"];
export type Filters = Partial<
  Record<
    "city" | "rooms" | "min_price" | "max_price" | "type" | "sort" | (typeof flags)[number],
    string
  >
>;

// The six stable slugs are also used by supabase/seed.sql. Never invent a database ID.
export const seedCities = [
  ["baki", "Bakı"],
  ["ganja", "Gəncə"],
  ["sumqayit", "Sumqayıt"],
  ["mingacevir", "Mingəçevir"],
  ["seki", "Şəki"],
  ["lankaran", "Lənkəran"],
].map(([slug, name]) => ({ id: slug, slug, name }));

export function normalize(params: Record<string, unknown>, cities: City[]): Filters {
  const filters: Filters = {};
  const city = cities.find((c) => c.id === params.city || (c.slug && c.slug === params.city));
  if (city) filters.city = city.slug || city.id;
  if (typeof params.rooms === "string" && /^[1-4]$/.test(params.rooms))
    filters.rooms = params.rooms;
  if (typeof params.type === "string" && types.includes(params.type)) filters.type = params.type;
  for (const k of ["min_price", "max_price"] as const) {
    const value = params[k];
    if (typeof value === "string" && /^\d{1,8}$/.test(value)) filters[k] = String(Number(value));
  }
  for (const flag of flags) if (params[flag] === "1") filters[flag] = "1";
  if (params.sort === "asc" || params.sort === "desc") filters.sort = params.sort;
  return filters;
}

export function describe(f: Filters, cities: City[], locale: Locale) {
  const t = discovery[locale],
    home = getDictionary(locale).home;
  const labels: Partial<Record<keyof Filters, string>> = {};
  if (f.city) labels.city = cities.find((c) => (c.slug || c.id) === f.city)?.name;
  if (f.rooms)
    labels.rooms =
      (f.rooms === "4" ? "4+" : f.rooms) +
      " " +
      (locale === "en" && f.rooms === "1" ? "room" : t.room);
  if (f.type) labels.type = t.types[types.indexOf(f.type)];
  if (f.min_price) labels.min_price = t.min + " " + f.min_price + " ₼";
  if (f.max_price) labels.max_price = t.max + " " + f.max_price + " ₼";
  flags.forEach((flag, i) => {
    if (f[flag]) labels[flag] = t.amenities[i] ?? home.premium;
  });
  return labels;
}
