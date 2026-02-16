"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { getMessages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/shared";
import { cn } from "@/lib/utils";

type BookingFormProps = {
  locale: Locale;
  rooms: Array<{ slug: string; name: string }>;
  defaultRoom?: string;
};

type BookingState = {
  roomSlug: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  fullName: string;
  email: string;
  phone: string;
  notes: string;
};

type BookingField = keyof BookingState;

type BookingErrorPayload = {
  error?: string;
  fieldErrors?: Partial<Record<BookingField, string[]>>;
  formErrors?: string[];
};

export function BookingForm({ locale, rooms, defaultRoom }: BookingFormProps) {
  const copy = getMessages(locale).bookingForm;
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<BookingField, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<BookingState>({
    roomSlug: defaultRoom && rooms.some((room) => room.slug === defaultRoom) ? defaultRoom : rooms[0]?.slug ?? "",
    checkIn: "",
    checkOut: "",
    guests: "2",
    fullName: "",
    email: "",
    phone: "",
    notes: "",
  });

  const selectedRoom = useMemo(() => rooms.find((room) => room.slug === form.roomSlug), [rooms, form.roomSlug]);

  function updateField<K extends BookingField>(key: K, value: BookingState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    setFormError(null);
  }

  function setErrorsFromPayload(payload: BookingErrorPayload) {
    const nextErrors: Partial<Record<BookingField, string>> = {};
    const keys = Object.keys(payload.fieldErrors ?? {}) as BookingField[];

    for (const key of keys) {
      const value = payload.fieldErrors?.[key]?.[0];
      if (value) {
        nextErrors[key] = value;
      }
    }

    setFieldErrors(nextErrors);
    setFormError(payload.formErrors?.[0] ?? payload.error ?? copy.bookingFailed);

    if (nextErrors.roomSlug || nextErrors.checkIn || nextErrors.checkOut || nextErrors.guests) {
      setStep(0);
      return;
    }

    if (nextErrors.fullName || nextErrors.email || nextErrors.phone || nextErrors.notes) {
      setStep(1);
    }
  }

  function validateStep(nextStep: number) {
    const errors: Partial<Record<BookingField, string>> = {};

    if (nextStep === 1) {
      if (!form.roomSlug) errors.roomSlug = copy.roomRequired;
      if (!form.checkIn) errors.checkIn = copy.checkInRequired;
      if (!form.checkOut) errors.checkOut = copy.checkOutRequired;
      if (!form.guests) errors.guests = copy.guestsRequired;
    }

    if (nextStep === 2) {
      if (!form.fullName.trim()) errors.fullName = copy.fullNameRequired;
      if (!form.email.trim()) errors.email = copy.emailRequired;
      if (!form.phone.trim()) errors.phone = copy.phoneRequired;
    }

    if (Object.keys(errors).length) {
      setFieldErrors((prev) => ({ ...prev, ...errors }));
      return false;
    }

    return true;
  }

  async function submitBooking() {
    setFormError(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomSlug: form.roomSlug,
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          guests: Number(form.guests),
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          notes: form.notes,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | (BookingErrorPayload & { referenceId?: string })
        | null;

      if (!response.ok) {
        setErrorsFromPayload(payload ?? {});
        return;
      }

      router.push(`/booking/success?ref=${payload?.referenceId ?? "PENDING"}`);
    } catch {
      setFormError(copy.unexpected);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!rooms.length) {
    return <div className="rounded-3xl border border-border-gray bg-white p-6 text-sm text-black/65 md:p-8">{copy.noRooms}</div>;
  }

  return (
    <div className="space-y-8 rounded-3xl border border-border-gray bg-white p-6 md:p-10">
      <div className="grid gap-2 sm:grid-cols-3">
        {copy.steps.map((label, index) => (
          <div
            key={label}
            className={cn(
              "flex items-center gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em]",
              index === step ? "border-primary-red bg-primary-red text-white" : "border-border-gray text-black/60",
            )}
          >
            <span
              className={cn(
                "inline-flex h-6 w-6 items-center justify-center rounded-full border text-[10px]",
                index === step ? "border-white/50 text-white" : "border-black/20 text-black/60",
              )}
            >
              {index + 1}
            </span>
            {label}
          </div>
        ))}
      </div>

      {step === 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.room}</label>
            <Select
              className={cn("h-14 text-base", fieldErrors.roomSlug ? "border-primary-red" : undefined)}
              value={form.roomSlug}
              onChange={(event) => updateField("roomSlug", event.target.value)}
            >
              {rooms.map((room) => (
                <option key={room.slug} value={room.slug}>
                  {room.name}
                </option>
              ))}
            </Select>
            {fieldErrors.roomSlug ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.roomSlug}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.checkIn}</label>
            <Input
              className={cn("h-14 text-base", fieldErrors.checkIn ? "border-primary-red" : undefined)}
              type="date"
              value={form.checkIn}
              onChange={(event) => updateField("checkIn", event.target.value)}
            />
            {fieldErrors.checkIn ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.checkIn}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.checkOut}</label>
            <Input
              className={cn("h-14 text-base", fieldErrors.checkOut ? "border-primary-red" : undefined)}
              type="date"
              value={form.checkOut}
              onChange={(event) => updateField("checkOut", event.target.value)}
            />
            {fieldErrors.checkOut ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.checkOut}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.guests}</label>
            <Select
              className={cn("h-14 text-base", fieldErrors.guests ? "border-primary-red" : undefined)}
              value={form.guests}
              onChange={(event) => updateField("guests", event.target.value)}
            >
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
              <option value="6">6</option>
            </Select>
            {fieldErrors.guests ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.guests}</p> : null}
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.fullName}</label>
            <Input
              className={cn("h-14 text-base", fieldErrors.fullName ? "border-primary-red" : undefined)}
              placeholder={copy.fullNamePlaceholder}
              value={form.fullName}
              onChange={(event) => updateField("fullName", event.target.value)}
            />
            {fieldErrors.fullName ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.fullName}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.email}</label>
            <Input
              className={cn("h-14 text-base", fieldErrors.email ? "border-primary-red" : undefined)}
              type="email"
              placeholder={copy.emailPlaceholder}
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
            />
            {fieldErrors.email ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.email}</p> : null}
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.phone}</label>
            <Input
              className={cn("h-14 text-base", fieldErrors.phone ? "border-primary-red" : undefined)}
              type="tel"
              placeholder={copy.phonePlaceholder}
              value={form.phone}
              onChange={(event) => updateField("phone", event.target.value)}
            />
            {fieldErrors.phone ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.phone}</p> : null}
          </div>
          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.notes}</label>
            <textarea
              value={form.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              rows={5}
              className={cn(
                "w-full rounded-xl border border-border-gray px-4 py-3 text-sm text-brand-black placeholder:text-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2",
                fieldErrors.notes ? "border-primary-red" : undefined,
              )}
              placeholder={copy.notesPlaceholder}
            />
            {fieldErrors.notes ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.notes}</p> : null}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4 rounded-2xl border border-border-gray bg-neutral-bg p-5">
          <h3 className="text-lg font-semibold text-brand-black">{copy.reviewTitle}</h3>
          <div className="grid gap-3 text-sm text-black/70 md:grid-cols-2">
            <p>
              {copy.room}: <span className="font-medium text-brand-black">{selectedRoom?.name ?? copy.fallback}</span>
            </p>
            <p>
              {copy.guests}: <span className="font-medium text-brand-black">{form.guests}</span>
            </p>
            <p>
              {copy.checkIn}: <span className="font-medium text-brand-black">{form.checkIn || copy.fallback}</span>
            </p>
            <p>
              {copy.checkOut}: <span className="font-medium text-brand-black">{form.checkOut || copy.fallback}</span>
            </p>
            <p>
              {copy.guest}: <span className="font-medium text-brand-black">{form.fullName || copy.fallback}</span>
            </p>
            <p>
              {copy.email}: <span className="font-medium text-brand-black">{form.email || copy.fallback}</span>
            </p>
            <p>
              {copy.phone}: <span className="font-medium text-brand-black">{form.phone || copy.fallback}</span>
            </p>
          </div>
          {form.notes ? <p className="text-sm text-black/65">{copy.notesLabel}: {form.notes}</p> : null}
        </div>
      ) : null}

      {formError ? <p className="rounded-xl bg-primary-red/10 px-4 py-3 text-sm text-primary-red">{formError}</p> : null}

      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="secondary" onClick={() => setStep((current) => Math.max(current - 1, 0))} disabled={step === 0 || isSubmitting}>
          {copy.back}
        </Button>

        {step < copy.steps.length - 1 ? (
          <Button
            onClick={() => {
              const nextStep = Math.min(step + 1, copy.steps.length - 1);
              if (validateStep(nextStep)) {
                setStep(nextStep);
              }
            }}
          >
            {copy.next}
          </Button>
        ) : (
          <Button onClick={submitBooking} disabled={isSubmitting}>
            {isSubmitting ? copy.submitting : copy.confirm}
          </Button>
        )}
      </div>
    </div>
  );
}
