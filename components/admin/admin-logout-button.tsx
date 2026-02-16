"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import type { Locale } from "@/lib/i18n/shared";

type AdminLogoutButtonProps = {
  locale: Locale;
};

export function AdminLogoutButton({ locale }: AdminLogoutButtonProps) {
  const router = useRouter();
  const label = getAdminMessages(locale).common.logout;

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <Button variant="secondary" onClick={logout}>
      {label}
    </Button>
  );
}

