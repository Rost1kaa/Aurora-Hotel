import { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Secure login for Hotel AURORA administration.",
};

export default async function AdminLoginPage() {
  const locale = await getRequestLocale();
  const copy = getAdminMessages(locale).loginPage;
  const adminUsername = process.env.ADMIN_USERNAME ?? "admin";

  return (
    <div className="min-h-[70vh] pb-20 pt-14">
      <Container className="max-w-xl space-y-7">
        <SectionHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
        />
        <AdminLoginForm defaultUsername={adminUsername} locale={locale} />
      </Container>
    </div>
  );
}

