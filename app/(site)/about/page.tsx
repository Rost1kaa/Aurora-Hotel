import Image from "next/image";
import { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about Hotel AURORA and our modern minimal hospitality philosophy.",
};

export default async function AboutPage() {
  const locale = await getRequestLocale();
  const copy = getMessages(locale).about;

  return (
    <div className="pb-20 pt-10 md:pt-14">
      <Container className="space-y-10">
        <SectionHeading eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />

        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-5 rounded-2xl border border-border-gray bg-white p-7 md:p-8">
            <p className="text-sm leading-relaxed text-black/70">{copy.paragraph1}</p>
            <p className="text-sm leading-relaxed text-black/70">{copy.paragraph2}</p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border-gray bg-neutral-bg p-4">
                <p className="text-2xl font-semibold text-brand-black">2014</p>
                <p className="text-xs uppercase tracking-[0.14em] text-black/50">{copy.founded}</p>
              </div>
              <div className="rounded-xl border border-border-gray bg-neutral-bg p-4">
                <p className="text-2xl font-semibold text-brand-black">120+</p>
                <p className="text-xs uppercase tracking-[0.14em] text-black/50">{copy.rooms}</p>
              </div>
              <div className="rounded-xl border border-border-gray bg-neutral-bg p-4">
                <p className="text-2xl font-semibold text-brand-black">4.9/5</p>
                <p className="text-xs uppercase tracking-[0.14em] text-black/50">{copy.rating}</p>
              </div>
            </div>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-2xl border border-border-gray">
            <Image
              src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80"
              alt="Hotel AURORA lobby interior"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
