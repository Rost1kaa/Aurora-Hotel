import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Hotel AURORA | Modern Minimal Coastal Stay",
    template: "%s | Hotel AURORA",
  },
  description:
    "Hotel AURORA offers modern minimal rooms, premium comfort, and curated amenities near the sea.",
  openGraph: {
    title: "Hotel AURORA",
    description:
      "Modern minimal hotel experience with premium rooms, curated amenities, and effortless booking.",
    url: siteUrl,
    siteName: "Hotel AURORA",
    type: "website",
    images: [
      {
        url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
        width: 1600,
        height: 900,
        alt: "Hotel AURORA facade",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hotel AURORA",
    description:
      "Modern minimal hotel with premium rooms, amenities, and seamless booking.",
    images: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
    ],
  },
  alternates: {
    canonical: "/",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getRequestLocale();

  return (
    <html lang={locale}>
      <body className={`${inter.variable} bg-neutral-bg text-brand-black antialiased`}>
        {children}
      </body>
    </html>
  );
}

