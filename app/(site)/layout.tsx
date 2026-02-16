import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getRequestLocale();

  return (
    <div className="flex min-h-screen flex-col bg-neutral-bg">
      <Navbar locale={locale} />
      <main className="flex-1 pt-20">{children}</main>
      <Footer locale={locale} />
    </div>
  );
}

