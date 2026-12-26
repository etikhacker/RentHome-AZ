import { Link } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/server";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { getLocale } from "next-intl/server";
import { getDictionary, type Locale } from "@/lib/i18n/dictionary";
import { Container } from "@/components/layout/container";
import { HeaderShell } from "@/components/layout/header-shell";
import { HeaderNav } from "@/components/layout/header-nav";

export async function SiteHeader() {
  const supabase = createClient();
  const locale = (await getLocale()) as Locale;
  const t = getDictionary(locale).nav;
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let fullName: string | null = null;
  let avatarUrl: string | null = null;
  let unreadNotifications = 0;

  if (user) {
    const [profileResult, notifResult] = await Promise.all([
      supabase.from("profiles").select("full_name, avatar_url").eq("id", user.id).single(),
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false),
    ]);
    fullName = profileResult.data?.full_name ?? null;
    avatarUrl = profileResult.data?.avatar_url ?? null;
    unreadNotifications = notifResult.count ?? 0;
  }

  const navItems = [
    { href: "/elanlar", label: t.search },
    { href: "/haqqimizda", label: t.how },
    { href: "/elaqe", label: t.contact },
  ];

  return (
    <header className="sticky top-0 z-50 rh-top">
      <HeaderShell>
        <Container size="wide" className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="rh-brand min-w-0 shrink font-display text-[18px] sm:text-[22px] font-semibold tracking-tight leading-none"
          >
            <svg
              aria-hidden
              viewBox="0 0 36 36"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 17 18 4l15 13M7 14v17h8V20h6v11h8V14" />
            </svg>
            Rent<span className="text-brick">Home</span>
            <span className="rh-az">AZ</span>
          </Link>

          <HeaderNav items={navItems} />

          <div className="flex items-center gap-2 sm:gap-3.5">
            <div className="hidden lg:block">
              <LanguageSwitcher current={locale} />
            </div>

            {user ? (
              <>
                <div className="hidden lg:flex items-center gap-3.5">
                  <NotificationBell userId={user.id} initialUnreadCount={unreadNotifications} />
                  <Link href="/mesajlar" className="text-sm text-ink-soft hover:text-ink">
                    {t.messages}
                  </Link>
                  <Link href="/favorilerim" className="text-sm text-ink-soft hover:text-ink">
                    {t.favorites}
                  </Link>
                  <Link
                    href="/profil"
                    className="flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-md text-sm font-medium bg-teal text-white hover:bg-teal-deep"
                  >
                    <span className="w-6 h-6 rounded-full bg-white/20 overflow-hidden flex items-center justify-center shrink-0">
                      {avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[10px]">{(fullName ?? "?")[0]?.toUpperCase()}</span>
                      )}
                    </span>
                    <span className="max-w-24 truncate">
                      {fullName ? fullName.split(" ")[0] : t.profile}
                    </span>
                  </Link>
                </div>
                {/* mobil: yalnız zəng qutusu + menyu */}
                <div className="lg:hidden">
                  <NotificationBell userId={user.id} initialUnreadCount={unreadNotifications} />
                </div>
              </>
            ) : (
              <>
                <div className="hidden lg:flex items-center gap-3.5">
                  <Link
                    href="/giris"
                    className="px-4 py-2 rounded-md text-sm font-medium border border-ink"
                  >
                    {t.login}
                  </Link>
                  <Link
                    href="/qeydiyyat"
                    className="px-4 py-2 rounded-md text-sm font-medium bg-teal text-white hover:bg-teal-deep"
                  >
                    {t.register}
                  </Link>
                </div>
              </>
            )}

            <MobileMenu
              locale={locale}
              navItems={navItems}
              isAuthed={!!user}
              fullName={fullName}
              avatarUrl={avatarUrl}
              unreadNotifications={unreadNotifications}
            />
          </div>
        </Container>
      </HeaderShell>
    </header>
  );
}
