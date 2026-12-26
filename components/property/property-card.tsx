import Image from "next/image";
import { House, MapPin, Star } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { getDictionary, type Locale } from "@/lib/i18n/dictionary";
import { discovery } from "@/lib/i18n/discovery";
import { FavoriteButton } from "./favorite-button";

type Props = {
  property: {
    id: string;
    title: string;
    price: number;
    floor: number | null;
    total_floors: number | null;
    rooms?: number;
    area_m2?: number;
    is_premium: boolean;
    is_renovated: boolean;
    is_furnished: boolean;
    has_elevator: boolean;
    has_balcony: boolean;
    utilities_included: boolean;
    cityName?: string;
    districtName?: string;
    thumbnailUrl?: string | null;
    thumbnailType?: string | null;
  };
  tilt?: "left" | "right";
  currentUserId?: string | null;
  favorited?: boolean;
};

export function PropertyCard({ property: p, currentUserId, favorited }: Props) {
  const locale = useLocale() as Locale;
  const t = discovery[locale];
  const location = [p.districtName, p.cityName].filter(Boolean).join(", ");
  const amenities = [
    p.is_renovated,
    p.is_furnished,
    p.has_elevator,
    p.has_balcony,
    p.utilities_included,
  ];
  return (
    <article className="rh-card">
      <Link href={`/elan/${p.id}`}>
        <div className="rh-photo">
          {!p.thumbnailUrl ? (
            <span>
              <House aria-hidden />
              {t.noPhoto}
            </span>
          ) : p.thumbnailType === "video" ? (
            <video src={p.thumbnailUrl} preload="metadata" muted playsInline />
          ) : (
            <Image
              src={p.thumbnailUrl}
              alt=""
              fill
              sizes="(max-width: 690px) 100vw, 390px"
              unoptimized
            />
          )}
          {p.is_premium && (
            <strong>
              <Star size={13} aria-hidden />
              Premium
            </strong>
          )}
        </div>
        <p className="rh-price">
          {Number(p.price).toLocaleString(locale)} ₼{" "}
          <small>{getDictionary(locale).home.perMonth}</small>
        </p>
        <h3>{p.title}</h3>
        {location && (
          <p className="rh-location">
            <MapPin size={16} aria-hidden />
            {location}
          </p>
        )}
        <div className="rh-specs">
          {!!p.rooms && (
            <span>
              {p.rooms} {p.rooms === 1 && locale === "en" ? "room" : t.room}
            </span>
          )}
          {!!p.area_m2 && <span>{p.area_m2} m²</span>}
          {p.floor != null && p.total_floors != null && (
            <span>
              {p.floor}/{p.total_floors} {t.floor}
            </span>
          )}
        </div>
        <p className="rh-tags">{t.amenities.filter((_, i) => amenities[i]).join(", ")}</p>
      </Link>
      <div className="rh-save">
        <FavoriteButton
          propertyId={p.id}
          currentUserId={currentUserId}
          initialFavorited={favorited}
        />
      </div>
    </article>
  );
}
