"use client";

import { FormEvent, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getMessages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/shared";
import { cn } from "@/lib/utils";

type ContactState = {
  fullName: string;
  email: string;
  subject: string;
  message: string;
};

type ContactField = keyof ContactState;

type ContactResponsePayload = {
  success?: boolean;
  error?: string;
  detail?: string;
  status?: number;
  errors?: Partial<Record<ContactField, string[]>>;
};

type ContactFormProps = {
  locale: Locale;
};

export function ContactForm({ locale }: ContactFormProps) {
  const [form, setForm] = useState<ContactState>({
    fullName: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactField, string>>>({});

  const copy = useMemo(() => getMessages(locale).contactForm, [locale]);

  function updateField<K extends ContactField>(key: K, value: ContactState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    setMessage(null);
  }

  function validateClientFields() {
    const nextErrors: Partial<Record<ContactField, string>> = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = copy.fullNameRequired;
    }
    if (!form.email.trim()) {
      nextErrors.email = copy.emailRequired;
    }
    if (!form.message.trim()) {
      nextErrors.message = copy.messageRequired;
    } else if (form.message.trim().length < 5) {
      nextErrors.message = copy.messageMin;
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateClientFields()) {
      setStatus("error");
      setMessage(copy.reviewFields);
      return;
    }

    setStatus("loading");
    setMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = (await response.json().catch(() => null)) as ContactResponsePayload | null;

      if (!response.ok) {
        if (response.status === 422) {
          const nextErrors: Partial<Record<ContactField, string>> = {};
          const keys = Object.keys(data?.errors ?? {}) as ContactField[];

          for (const key of keys) {
            const value = data?.errors?.[key]?.[0];
            if (value) {
              nextErrors[key] = value;
            }
          }

          setFieldErrors(nextErrors);
          setMessage(copy.reviewFields);
        } else {
          const detail = data?.detail ? ` ${data.detail}` : "";
          setMessage(`${data?.error ?? copy.failed}${detail}`);
        }

        setStatus("error");
        return;
      }

      setStatus("success");
      setMessage(copy.success);
      setForm({
        fullName: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch {
      setStatus("error");
      setMessage(copy.unexpected);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border-gray bg-white p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
            {copy.fullName}
          </label>
          <Input
            className={cn("h-14 text-base", fieldErrors.fullName ? "border-primary-red" : undefined)}
            value={form.fullName}
            onChange={(event) => updateField("fullName", event.target.value)}
            placeholder={copy.fullNamePlaceholder}
          />
          {fieldErrors.fullName ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.fullName}</p> : null}
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
            {copy.email}
          </label>
          <Input
            className={cn("h-14 text-base", fieldErrors.email ? "border-primary-red" : undefined)}
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder={copy.emailPlaceholder}
          />
          {fieldErrors.email ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.email}</p> : null}
        </div>
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
          {copy.subject}
        </label>
        <Input
          className={cn("h-14 text-base", fieldErrors.subject ? "border-primary-red" : undefined)}
          value={form.subject}
          onChange={(event) => updateField("subject", event.target.value)}
          placeholder={copy.subjectPlaceholder}
        />
        {fieldErrors.subject ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.subject}</p> : null}
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
          {copy.message}
        </label>
        <textarea
          rows={6}
          value={form.message}
          onChange={(event) => updateField("message", event.target.value)}
          className={cn(
            "w-full rounded-xl border border-border-gray px-4 py-3 text-sm text-brand-black placeholder:text-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2",
            fieldErrors.message ? "border-primary-red" : undefined,
          )}
          placeholder={copy.messagePlaceholder}
        />
        {fieldErrors.message ? <p className="mt-2 text-xs text-primary-red">{fieldErrors.message}</p> : null}
      </div>
      {message ? (
        <p
          className={`rounded-xl px-4 py-3 text-sm ${
            status === "success" ? "bg-green-50 text-green-700" : "bg-primary-red/10 text-primary-red"
          }`}
        >
          {message}
        </p>
      ) : null}
      <Button type="submit" disabled={status === "loading"}>
        {status === "loading" ? copy.sending : copy.submit}
      </Button>
    </form>
  );
}
