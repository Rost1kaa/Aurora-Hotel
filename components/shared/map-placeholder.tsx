import { MapPin } from "lucide-react";
import { getMessages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/shared";

type MapPlaceholderProps = {
  address: string;
  locale: Locale;
};

export function MapPlaceholder({ address, locale }: MapPlaceholderProps) {
  const copy = getMessages(locale).map;

  return (
    <div className="rounded-2xl border border-border-gray bg-white p-6">
      <div className="flex items-center gap-3">
        <MapPin className="h-5 w-5 text-primary-red" />
        <p className="text-sm font-medium text-brand-black">{address}</p>
      </div>
      <div className="mt-5 h-64 rounded-xl border border-dashed border-border-gray bg-neutral-bg px-5 py-4">
        <p className="text-sm text-black/60">{copy.title}</p>
        <p className="mt-1 text-xs text-black/45">{copy.hint}</p>
      </div>
    </div>
  );
}
