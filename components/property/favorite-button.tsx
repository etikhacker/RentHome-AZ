"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { discovery } from "@/lib/i18n/discovery";
import type { Locale } from "@/lib/i18n/dictionary";
import { Heart } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function FavoriteButton({
  propertyId,
  currentUserId,
  initialFavorited,
}: {
  propertyId: string;
  /** Server-də artıq bilinirsə ötür - hər kartın öz auth sorğusu atmasının qarşısını alır */
  currentUserId?: string | null;
  initialFavorited?: boolean;
}) {
  const supabase = createClient();
  const router = useRouter();
  const t = discovery[useLocale() as Locale];
  const [failed, setFailed] = useState(false);

  const knownUpfront = currentUserId !== undefined;
  const [userId, setUserId] = useState<string | null>(currentUserId ?? null);
  const [favorited, setFavorited] = useState(initialFavorited ?? false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (knownUpfront) return; // server artıq ötürüb, təkrar sorğu lazım deyil
    let active = true;
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      setUserId(user?.id ?? null);

      if (user) {
        const { data } = await supabase
          .from("favorites")
          .select("id")
          .eq("user_id", user.id)
          .eq("property_id", propertyId)
          .maybeSingle();
        if (active) setFavorited(!!data);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [propertyId, knownUpfront]);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!userId) {
      router.push(`/giris?next=/elan/${propertyId}`);
      return;
    }

    setLoading(true);
    setFailed(false);
    try {
      const { error } = favorited
        ? await supabase
            .from("favorites")
            .delete()
            .eq("user_id", userId)
            .eq("property_id", propertyId)
        : await supabase.from("favorites").insert({ user_id: userId, property_id: propertyId });
      if (error) throw error;
      setFavorited(!favorited);
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={favorited ? t.delFavorite : t.addFavorite}
        aria-pressed={favorited}
        onClick={handleClick}
        disabled={loading}
        className="grid place-items-center h-11 w-11 rounded-full bg-white shadow-sm"
      >
        <Heart size={19} className={favorited ? "fill-brick text-brick" : "text-ink-soft"} />
      </button>
      {failed && (
        <span
          role="alert"
          className="absolute right-0 top-full mt-1 w-40 rounded-md bg-white p-2 text-sm text-brick"
        >
          {t.saveError}
        </span>
      )}
    </div>
  );
}
