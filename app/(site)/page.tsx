import Image from "next/image";
import type { Metadata } from "next";
import Script from "next/script";
import { Award, Clock4, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { amenities, testimonials } from "@/lib/data/mock";
import { getRooms } from "@/lib/data/repository";
import { FadeIn } from "@/components/shared/fade-in";
import { iconMap } from "@/components/shared/icon-map";
import { RoomCard } from "@/components/rooms/room-card";
import { Card } from "@/components/ui/card";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import type { Locale } from "@/lib/i18n/shared";

export const metadata: Metadata = {
  title: "Home",
  description:
    "Discover Hotel AURORA, a modern minimal luxury stay with premium rooms, amenities, and seamless booking.",
};

const testimonialsByLocale: Record<
  Locale,
  Record<
    string,
    {
      quote: string;
      guestName: string;
      origin: string;
    }
  >
> = {
  ka: {
    "t-1": {
      quote: "სუფთა დიზაინი, უნაკლო სერვისი და ერთ-ერთი ყველაზე მშვიდი სასტუმროს გარემო, რაც კი გამომიცდია.",
      guestName: "ოლივია მარტინი",
      origin: "ლონდონი, დიდი ბრიტანეთი",
    },
    "t-2": {
      quote: "ჩექ-ინიდან ჩექ-აუტამდე ყველა დეტალი გააზრებული იყო. ზღვის მხარეს ნომერი გამორჩეულია.",
      guestName: "ეთან კოული",
      origin: "ბოსტონი, აშშ",
    },
    "t-3": {
      quote: "მინიმალისტური, ელეგანტური და მშვიდი. ზუსტად ის, რაც მოკლე განტვირთვისთვის მჭირდებოდა.",
      guestName: "მაია ნოვაკი",
      origin: "ბერლინი, გერმანია",
    },
  },
  en: {
    "t-1": {
      quote: "Clean design, flawless service, and one of the calmest hotel environments I have experienced.",
      guestName: "Olivia Martin",
      origin: "London, UK",
    },
    "t-2": {
      quote: "From check-in to checkout, every detail felt intentional. The sea-facing suite is exceptional.",
      guestName: "Ethan Cole",
      origin: "Boston, US",
    },
    "t-3": {
      quote: "Minimal, elegant, and quiet. Exactly what I wanted for a short recharge trip.",
      guestName: "Maya Novak",
      origin: "Berlin, DE",
    },
  },
};

export default async function HomePage() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  const copy = messages.home;
  const trustIcons = [ShieldCheck, Award, Sparkles, Clock4] as const;
  const featuredRooms = (await getRooms()).filter((room) => room.featured).slice(0, 3);

  const hotelSchema = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: "Hotel AURORA",
    description:
      "Modern minimal hotel offering premium rooms, curated amenities, and seamless booking near the coast.",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    starRating: {
      "@type": "Rating",
      ratingValue: "5",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "88 Aurora Coastline Ave",
      addressLocality: "Red Bay",
      addressCountry: "US",
    },
    amenityFeature: amenities.map((item) => ({
      "@type": "LocationFeatureSpecification",
      name: item.title,
      value: true,
    })),
  };

  return (
    <>
      <div className="space-y-20 pb-20 pt-10 md:space-y-24">
        <section>
          <Container>
            <div className="relative overflow-hidden rounded-3xl border border-border-gray">
              <div className="absolute inset-0 bg-black/45" />
              <Image
                src="https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=2000&q=80"
                alt="Hotel AURORA hero"
                fill
                priority
                className="object-cover"
                sizes="100vw"
              />
              <div className="relative z-10 px-8 py-20 text-white md:px-16 md:py-28">
                <FadeIn>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/90">{copy.brand}</p>
                  <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">{copy.heroTitle}</h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">{copy.heroText}</p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Button href="/booking">{copy.reserve}</Button>
                    <Button href="/rooms" variant="secondary" className="border-white bg-white/10 text-white hover:bg-white/20">
                      {copy.exploreRooms}
                    </Button>
                  </div>
                </FadeIn>
              </div>
            </div>
          </Container>
        </section>

        <section>
          <Container>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {copy.trustItems.map((label, index) => {
                const Icon = trustIcons[index] ?? Sparkles;

                return (
                  <FadeIn key={label} delay={index * 0.05} className="h-full">
                    <Card className="flex h-full items-start gap-3 p-5">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-red/10 text-primary-red">
                        <Icon className="h-5 w-5" />
                      </span>
                      <p className="pt-1 text-sm font-medium leading-relaxed text-brand-black">{label}</p>
                    </Card>
                  </FadeIn>
                );
              })}
            </div>
          </Container>
        </section>

        <section>
          <Container>
            <SectionHeading
              eyebrow={copy.featuredEyebrow}
              title={copy.featuredTitle}
              description={copy.featuredDesc}
              action={
                <Button href="/rooms" variant="ghost">
                  {copy.viewAllRooms}
                </Button>
              }
            />
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {featuredRooms.map((room, index) => (
                <FadeIn key={room.id} delay={index * 0.05}>
                  <RoomCard locale={locale} room={room} />
                </FadeIn>
              ))}
            </div>
          </Container>
        </section>

        <section>
          <Container>
            <SectionHeading eyebrow={copy.amenitiesEyebrow} title={copy.amenitiesTitle} description={copy.amenitiesDesc} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {amenities.map((amenity, index) => {
                const Icon = iconMap[amenity.icon as keyof typeof iconMap] ?? Sparkles;
                const localizedAmenity = messages.amenitiesItems[amenity.id] ?? {
                  title: amenity.title,
                  description: amenity.description,
                };

                return (
                  <FadeIn key={amenity.id} delay={index * 0.04}>
                    <Card className="p-6">
                      <Icon className="h-6 w-6 text-primary-red" />
                      <h3 className="mt-4 text-lg font-semibold text-brand-black">{localizedAmenity.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-black/65">{localizedAmenity.description}</p>
                    </Card>
                  </FadeIn>
                );
              })}
            </div>
          </Container>
        </section>

        <section>
          <Container>
            <SectionHeading
              eyebrow={copy.testimonialsEyebrow}
              title={copy.testimonialsTitle}
              description={copy.testimonialsDesc}
            />
            <div className="grid gap-5 md:grid-cols-3">
              {testimonials.map((testimonial, index) => {
                const localizedTestimonial = testimonialsByLocale[locale][testimonial.id] ?? {
                  quote: testimonial.quote,
                  guestName: testimonial.guestName,
                  origin: testimonial.origin,
                };

                return (
                  <FadeIn key={testimonial.id} delay={index * 0.05} className="h-full">
                    <Card className="flex h-full min-h-[240px] flex-col p-6">
                    <div className="mb-4 flex gap-1">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={`${testimonial.id}-${i}`} className="h-4 w-4 fill-primary-red text-primary-red" />
                      ))}
                    </div>
                    <p className="flex-1 text-sm leading-relaxed text-black/75">&ldquo;{localizedTestimonial.quote}&rdquo;</p>
                    <p className="mt-4 text-sm font-semibold text-brand-black">{localizedTestimonial.guestName}</p>
                    <p className="text-xs text-black/60">{localizedTestimonial.origin}</p>
                    </Card>
                  </FadeIn>
                );
              })}
            </div>
          </Container>
        </section>

        <section>
          <Container>
            <FadeIn>
              <div className="grid overflow-hidden rounded-3xl border border-border-gray bg-white lg:grid-cols-[1.1fr_1fr]">
                <div className="space-y-4 p-8 md:p-10">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-red">{copy.locationEyebrow}</p>
                  <h2 className="text-3xl font-semibold tracking-tight text-brand-black">{copy.locationTitle}</h2>
                  <p className="max-w-xl text-sm leading-relaxed text-black/70">{copy.locationDesc}</p>
                  <Button href="/contact" variant="secondary">
                    {copy.locationCta}
                  </Button>
                </div>
                <div className="relative min-h-[280px]">
                  <Image
                    src="https://images.unsplash.com/photo-1483683804023-6ccdb62f86ef?auto=format&fit=crop&w=1400&q=80"
                    alt="City and coastline near Hotel AURORA"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                </div>
              </div>
            </FadeIn>
          </Container>
        </section>

        <section>
          <Container>
            <div className="rounded-2xl bg-primary-red px-8 py-7 text-white md:flex md:items-center md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">{copy.offerEyebrow}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight">{copy.offerTitle}</p>
              </div>
              <Button href="/booking" variant="secondary" className="mt-5 border-white bg-white text-primary-red hover:bg-white/90 md:mt-0">
                {copy.offerCta}
              </Button>
            </div>
          </Container>
        </section>
      </div>
      <Script id="hotel-json-ld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(hotelSchema) }} />
    </>
  );
}
