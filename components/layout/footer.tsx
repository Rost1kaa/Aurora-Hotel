import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getMessages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/shared";

type FooterProps = {
  locale: Locale;
};

export function Footer({ locale }: FooterProps) {
  const messages = getMessages(locale);

  return (
    <footer className="border-t border-border-gray bg-white py-10">
      <Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <p className="text-base font-semibold text-brand-black">Hotel AURORA</p>
          <p className="mt-2 text-sm text-black/60">{messages.footer.tagline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          {messages.footer.links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-brand-black/80 transition hover:text-primary-red"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </Container>
    </footer>
  );
}
