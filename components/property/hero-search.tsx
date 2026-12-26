"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  DoorOpen,
  MapPin,
  Search,
  SlidersHorizontal,
  Wallet,
  X,
  History,
  ChevronDown,
} from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n/dictionary";
import { discovery } from "@/lib/i18n/discovery";
import { describe, flags, normalize, sorts, types, type City, type Filters } from "@/lib/discovery";

const storageKey = "rh:last-search:v1";
const entries = (f: Filters) => new URLSearchParams(f).toString();

export function HeroSearch({
  cities,
  locale,
  filters,
}: {
  cities: City[];
  locale: Locale;
  filters?: Filters;
}) {
  const home = getDictionary(locale).home;
  const t = discovery[locale];
  const root = `/${locale}/elanlar`;
  const [more, setMore] = useState(false);
  const [last, setLast] = useState<Filters>({});
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      if (filters) {
        if (
          Object.keys(filters).some((key) => key !== "sort") &&
          !(Number(filters.min_price) > Number(filters.max_price))
        )
          localStorage.setItem(storageKey, entries(filters));
      } else {
        const raw = localStorage.getItem(storageKey);
        if (raw) setLast(normalize(Object.fromEntries(new URLSearchParams(raw)), cities));
      }
    } catch {
      /* Browsing stays functional without local storage. */
    }
  }, [cities, filters]);
  const labels = describe(filters ?? last, cities, locale);
  const count = flags.filter((k) => filters?.[k]).length + Number(!!filters?.min_price);
  const prices = { type: "number", inputMode: "numeric", min: 0, max: 99999999, step: 1 } as const;
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = normalize(Object.fromEntries(new FormData(e.currentTarget)), cities);
    if (Number(data.min_price) > Number(data.max_price)) {
      setMore(true);
      setError(true);
      e.currentTarget.querySelector<HTMLInputElement>('input[name="max_price"]')?.focus();
      return;
    }
    const search = entries(data);
    window.location.assign(root + (search ? "?" + search : ""));
  }
  return (
    <div className={filters ? "rh-filters" : "rh-finder"}>
      <form
        action={root}
        method="get"
        className="rh-search"
        onSubmit={submit}
        onChange={() => setError(false)}
        aria-label={t.select}
      >
        <div className="rh-row">
          <label>
            <MapPin />
            <span>{home.city}</span>
            <select defaultValue={filters?.city} name="city">
              <option value="">{home.allCities}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.slug || c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
          <label>
            <Building2 />
            <span>{home.propertyType}</span>
            <select name="type" defaultValue={filters?.type}>
              <option value="">{home.all}</option>
              {types.map((k, i) => (
                <option key={k} value={k}>
                  {t.types[i]}
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
          <label>
            <DoorOpen />
            <span>{home.rooms}</span>
            <select name="rooms" defaultValue={filters?.rooms}>
              <option value="">{home.anyRooms}</option>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n === 4 ? "4+" : n}
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
          <label>
            <Wallet />
            <span>{t.limit} (₼)</span>
            <input
              {...prices}
              name="max_price"
              placeholder={t.max}
              defaultValue={filters?.max_price}
              aria-invalid={error}
            />
          </label>
          <div className="rh-actions">
            <button
              type="button"
              className="rh-more"
              aria-label={t.filters}
              aria-expanded={more}
              aria-controls="more-filters"
              onClick={() => setMore(!more)}
            >
              <SlidersHorizontal />
              <span>{t.filters}</span>
              {count > 0 && <strong>{count}</strong>}
            </button>
            <button className="rh-submit" type="submit">
              <Search />
              {home.search_btn}
            </button>
          </div>
        </div>
        <div id="more-filters" hidden={!more}>
          <label>
            {t.min} (₼)
            <input {...prices} name="min_price" placeholder="0" defaultValue={filters?.min_price} />
          </label>
          {flags.map((k, i) => (
            <label key={k}>
              <input type="checkbox" name={k} value="1" defaultChecked={!!filters?.[k]} />
              {t.amenities[i] ?? "Premium"}
            </label>
          ))}
        </div>
        {error && (
          <p role="alert" className="rh-error">
            {t.invalid}
          </p>
        )}
        {filters && <input type="hidden" name="sort" value={filters.sort ?? "new"} />}
      </form>
      {filters ? (
        <div className="rh-refine">
          {Object.entries(labels).map(([key, label]) => {
            const next = new URLSearchParams(filters);
            next.delete(key);
            return (
              <a
                key={key}
                href={root + (next.size ? "?" + next : "")}
                aria-label={t.remove + " " + label}
              >
                {label}
                <X size={14} />
              </a>
            );
          })}
          {Object.keys(filters).length > 0 && (
            <a className="rh-reset" href={root}>
              {t.reset}
            </a>
          )}
          <label>
            {t.sort}
            <select
              value={filters.sort ?? "new"}
              onChange={(e) => {
                const params = new URLSearchParams(filters);
                if (e.currentTarget.value === "new") params.delete("sort");
                else params.set("sort", e.currentTarget.value);
                window.location.assign(root + (params.size ? "?" + params : ""));
              }}
            >
              {sorts.map((s, i) => (
                <option value={s} key={s}>
                  {t.orders[i]}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : (
        Object.keys(labels).length > 0 && (
          <div className="rh-history">
            <History size={16} />
            <a href={root + "?" + entries(last)} title={t.recentHint}>
              {t.recent} — {Object.values(labels).join(", ")}
            </a>
            <button
              aria-label={t.remove}
              onClick={() => {
                setLast({});
                try {
                  localStorage.removeItem(storageKey);
                } catch {}
              }}
            >
              <X size={16} />
            </button>
          </div>
        )
      )}
    </div>
  );
}
