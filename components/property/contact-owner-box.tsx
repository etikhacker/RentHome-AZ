"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/client";

export function ContactOwnerBox({
  propertyId,
  ownerId,
  ownerPhone,
  ownerWhatsapp,
  currentUserId,
}: {
  propertyId: string;
  ownerId: string;
  ownerPhone: string;
  ownerWhatsapp: string | null;
  currentUserId: string | null;
}) {
  const t = useTranslations("listing");
  const supabase = createClient();
  const router = useRouter();
  const pathname = usePathname();

  const [message, setMessage] = useState(t("messagePlaceholder"));
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    if (!currentUserId) {
      router.push(`/giris?next=${pathname}`);
      return;
    }
    setLoading(true);
    setError(null);

    const { error } = await supabase.from("messages").insert({
      property_id: propertyId,
      sender_id: currentUserId,
      receiver_id: ownerId,
      content: message,
    });

    setLoading(false);
    if (error) {
      setError(t("messageError"));
      return;
    }
    setSent(true);
  }

  return (
    <div className="transition-colors bg-paper border border-line bg-white shadow-[0_12px_30px_-24px_rgba(23,56,50,.6)] rounded-2xl p-5">
      <h3 className="font-display text-lg font-medium mb-3">{t("contactTitle")}</h3>

      <div className="flex flex-col gap-2 mb-4 sm:flex-row">
        <a
          href={`tel:${ownerPhone}`}
          className="flex-1 text-center border border-line rounded-lg py-2.5 text-sm font-medium"
        >
          {t("call")}
        </a>
        {ownerWhatsapp && (
          <a
            href={`https://wa.me/${ownerWhatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center bg-brick text-white rounded-lg py-2.5 text-sm font-medium"
          >
            {t("whatsapp")}
          </a>
        )}
      </div>

      {sent ? (
        <p className="text-sm text-teal-deep bg-teal/10 rounded-lg px-3 py-2">
          {t("messageSent")}
        </p>
      ) : (
        <>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full border border-line bg-white rounded-lg px-3 py-2.5 text-sm mb-2"
          />
          {error && <p className="text-sm text-brick mb-2">{error}</p>}
          <button
            onClick={handleSend}
            disabled={loading}
            className="w-full bg-brick hover:bg-brick-deep text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {loading ? t("sending") : t("sendMessage")}
          </button>
        </>
      )}
    </div>
  );
}
