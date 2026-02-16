import { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export const metadata: Metadata = {
  title: "Booking Success",
  description: "Your booking has been received by Hotel AURORA.",
};

type BookingSuccessPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BookingSuccessPage({ searchParams }: BookingSuccessPageProps) {
  const locale = await getRequestLocale();
  const copy = getMessages(locale).bookingSuccess;
  const params = await searchParams;
  const referenceId = typeof params.ref === "string" ? params.ref : "PENDING";

  return (
    <div className="pb-20 pt-14">
      <Container className="max-w-3xl">
        <div className="rounded-3xl border border-border-gray bg-white p-8 text-center md:p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary-red" />
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-brand-black">{copy.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-black/70">{copy.text}</p>
          <p className="mt-4 text-2xl font-semibold tracking-[0.2em] text-primary-red">{referenceId}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/rooms" variant="secondary">
              {copy.browse}
            </Button>
            <Button href="/">{copy.home}</Button>
          </div>
          <p className="mt-6 text-xs text-black/55">
            {copy.supportPrefix} <Link href="/contact" className="text-primary-red hover:underline">{copy.support}</Link>.
          </p>
        </div>
      </Container>
    </div>
  );
}
