import { Metadata } from "next";
import { ContactForm } from "@/components/shared/contact-form";
import { MapPlaceholder } from "@/components/shared/map-placeholder";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Hotel AURORA for reservations, group stays, or special requests.",
};

export default async function ContactPage() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  const copy = messages.contactPage;

  return (
    <div className="pb-20 pt-10 md:pt-14">
      <Container className="space-y-10">
        <SectionHeading eyebrow={copy.title} title={copy.heading} description={copy.subheading} />
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <ContactForm locale={locale} />
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black/45">{copy.phone}</p>
                <p className="mt-3 text-sm text-brand-black">+1 (212) 555-0198</p>
              </Card>
              <Card className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black/45">{copy.email}</p>
                <p className="mt-3 text-sm text-brand-black">stay@auroraredhotel.com</p>
              </Card>
              <Card className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black/45">{copy.address}</p>
                <p className="mt-3 text-sm text-brand-black">{copy.addressValue}</p>
              </Card>
              <Card className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black/45">{copy.hours}</p>
                <p className="mt-3 text-sm text-brand-black">{copy.hoursValue}</p>
              </Card>
            </div>
            <MapPlaceholder address={copy.addressValue} locale={locale} />
          </div>
        </div>
      </Container>
    </div>
  );
}
