import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Hotel, LayoutDashboard, BedDouble, CalendarDays, ArrowLeft } from "lucide-react";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    redirect("/admin/login");
  }

  const session = await verifySessionToken(token);

  if (!session) {
    redirect("/admin/login");
  }
  const locale = await getRequestLocale();
  const copy = getAdminMessages(locale);

  const navItems = [
    { href: "/admin/dashboard", label: copy.layout.nav.dashboard, icon: LayoutDashboard },
    { href: "/admin/rooms", label: copy.layout.nav.rooms, icon: BedDouble },
    { href: "/admin/bookings", label: copy.layout.nav.bookings, icon: CalendarDays },
  ];

  return (
    <div className="min-h-screen bg-neutral-bg lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-border-gray bg-white p-6 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 text-brand-black">
          <Hotel className="h-5 w-5 text-primary-red" />
          <p className="text-sm font-semibold tracking-[0.08em]">{copy.layout.brand}</p>
        </div>
        <div className="mt-4">
          <LanguageSwitcher locale={locale} compact />
        </div>
        <nav className="mt-8 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl border border-border-gray px-4 py-3 text-sm text-black/75 transition hover:border-primary-red hover:text-primary-red"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 space-y-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl border border-border-gray px-4 py-3 text-sm text-black/75 transition hover:border-primary-red hover:text-primary-red"
          >
            <ArrowLeft className="h-4 w-4" />
            {locale === "ka" ? "მთავარზე დაბრუნება" : "Back to Site"}
          </Link>
          <AdminLogoutButton locale={locale} />
        </div>
      </aside>
      <main className="p-6 md:p-8">{children}</main>
    </div>
  );
}

