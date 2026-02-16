import { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { iconMap } from "@/components/shared/icon-map";
import { amenities } from "@/lib/data/mock";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export const metadata: Metadata = {
  title: "Amenities",
  description: "Explore wellness, dining, and lifestyle amenities at Hotel AURORA.",
};

export default async function AmenitiesPage() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  const copy = messages.amenitiesPage;
  const amenityLabels = messages.amenitiesItems;

  return (
    <div className="pb-20 pt-10 md:pt-14">
      <Container>
        <SectionHeading eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {amenities.map((amenity) => {
            const Icon = iconMap[amenity.icon as keyof typeof iconMap] ?? Sparkles;
            const localizedAmenity = amenityLabels[amenity.id] ?? {
              title: amenity.title,
              description: amenity.description,
            };

            return (
              <Card key={amenity.id} className="p-6">
                <Icon className="h-6 w-6 text-primary-red" />
                <h3 className="mt-4 text-lg font-semibold text-brand-black">{localizedAmenity.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/70">{localizedAmenity.description}</p>
              </Card>
            );
          })}
        </div>
      </Container>
    </div>
  );
}
