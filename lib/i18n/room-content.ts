import type { Room } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/shared";

const I18N_PREFIX = "__i18n__:";

type RoomTextField = "name" | "shortDescription" | "description";

type LocalizedPair = {
  ka: string;
  en: string;
};

function normalizeInput(value: string | undefined): string {
  return value?.trim() ?? "";
}

export function getLocalizedTextPair(rawValue: string): LocalizedPair {
  const raw = rawValue.trim();

  if (!raw) {
    return { ka: "", en: "" };
  }

  if (!raw.startsWith(I18N_PREFIX)) {
    return { ka: raw, en: raw };
  }

  const payload = raw.slice(I18N_PREFIX.length);

  try {
    const parsed = JSON.parse(payload) as Partial<LocalizedPair>;
    const ka = normalizeInput(parsed.ka);
    const en = normalizeInput(parsed.en);
    const resolvedKa = ka || en || raw;
    const resolvedEn = en || ka || raw;

    return {
      ka: resolvedKa,
      en: resolvedEn,
    };
  } catch {
    return { ka: raw, en: raw };
  }
}

export function getLocalizedText(rawValue: string, locale: Locale): string {
  const pair = getLocalizedTextPair(rawValue);
  return locale === "ka" ? pair.ka || pair.en : pair.en || pair.ka;
}

export function serializeLocalizedText(input: {
  ka?: string;
  en?: string;
  fallback?: string;
}): string {
  const fallback = normalizeInput(input.fallback);
  const ka = normalizeInput(input.ka);
  const en = normalizeInput(input.en);

  if (!ka && !en) {
    return fallback;
  }

  const resolvedKa = ka || en || fallback;
  const resolvedEn = en || ka || fallback;

  if (!resolvedKa && !resolvedEn) {
    return fallback;
  }

  if (resolvedKa === resolvedEn) {
    return resolvedKa;
  }

  return `${I18N_PREFIX}${JSON.stringify({ ka: resolvedKa, en: resolvedEn })}`;
}

export function getLocalizedRoomContent(room: Room, locale: Locale) {
  return {
    name: getLocalizedText(room.name, locale),
    shortDescription: getLocalizedText(room.shortDescription, locale),
    description: getLocalizedText(room.description, locale),
  };
}

export function getRoomFieldTranslations(room: Room, field: RoomTextField): LocalizedPair {
  return getLocalizedTextPair(room[field]);
}
