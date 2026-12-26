import { ArrowUpRight, RotateCw } from "lucide-react";
import { discovery } from "@/lib/i18n/discovery";
import type { Locale } from "@/lib/i18n/dictionary";
import type { Filters } from "@/lib/discovery";

// Hairline adaptation of the site's House pictogram. The hit area stays fixed as the door opens.
export function HouseSketch() {
  return (
    <svg
      className="rh-house"
      viewBox="0 0 160 128"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="m10 88 65-34 75 38-65 34z" strokeOpacity=".3" />
      <path d="M25 54v36l46 23 61-31V46L109 8 48 39Z" fill="var(--rh-card)" />
      <path d="m25 53 23-14 23 36v38m0-38 61-30M71 105l61-31M25 83l46 22" />
      <path d="m17 55 31-23 62-30 30 44-70 34-24-39-29 20Z" fill="var(--rh-card)" />
      <path d="m17 55 31-23 25 40 64-31M73 72l-3 8M48 32l-2 9" />
      <path d="m83 80 14-7v17l-14 7Zm24-12 14-7v17l-14 7ZM90 77v16m24-28v16" />
      <path d="M38 96V68l17 9v28M38 89l17 9" strokeWidth="2" />
      <g className="rh-door" stroke="var(--rh-warm)" strokeWidth="2.2">
        <path d="M38 96V68l17 9v28Z" fill="var(--rh-card)" />
        <path d="M51 89v2" />
      </g>
      <path d="m36 96-8 4 21 11 8-5m-29-6v4l21 11 8-5v-4m-8 5v4" />
    </svg>
  );
}

export function DiscoveryState({
  locale,
  failed,
  filters,
}: {
  locale: Locale;
  failed: boolean;
  filters?: Filters;
}) {
  const t = discovery[locale];
  const narrowed = Object.keys(filters ?? {}).some((k) => k !== "sort");
  const url = `/${locale}/elanlar`;
  const href = failed
    ? filters
      ? url + "?" + new URLSearchParams(filters)
      : "/" + locale
    : narrowed
      ? url
      : `/${locale}/elaqe`;
  return (
    <div className="rh-state" role="status">
      <HouseSketch />
      <div>
        <h3>{failed ? t.unavailable : narrowed ? t.noMatch : t.none}</h3>
        <p>{failed ? t.failed : narrowed ? t.expand : t.noHistory}</p>
      </div>
      <a href={href}>
        {failed ? t.retry : narrowed ? t.reset : t.post}
        {failed ? <RotateCw /> : <ArrowUpRight />}
      </a>
    </div>
  );
}
