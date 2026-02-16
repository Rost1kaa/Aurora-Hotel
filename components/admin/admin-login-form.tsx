"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import type { Locale } from "@/lib/i18n/shared";

type AdminLoginFormProps = {
  defaultUsername?: string;
  locale: Locale;
};

export function AdminLoginForm({ defaultUsername = "admin", locale }: AdminLoginFormProps) {
  const router = useRouter();
  const copy = getAdminMessages(locale).loginForm;
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const payload = {
      username: String(formData.get("username") ?? ""),
      password: String(formData.get("password") ?? ""),
    };

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(response.status === 401 ? copy.authFailed : data.error ?? copy.authFailed);
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError(copy.unexpected);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border-gray bg-white p-6">
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
          {copy.username}
        </label>
        <Input name="username" defaultValue={defaultUsername} required />
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
          {copy.password}
        </label>
        <Input name="password" type="password" required />
      </div>
      {error ? <p className="rounded-xl bg-primary-red/10 px-4 py-3 text-sm text-primary-red">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? copy.signingIn : copy.signIn}
      </Button>
      <p className="text-xs text-black/50">
        {copy.configuredUsername}: {defaultUsername}
      </p>
    </form>
  );
}

