import { AdminRoomsCrud } from "@/components/admin/admin-rooms-crud";
import { getRooms } from "@/lib/data/repository";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function AdminRoomsPage() {
  const locale = await getRequestLocale();
  const copy = getAdminMessages(locale).roomsPage;
  const rooms = await getRooms();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-black">{copy.title}</h1>
        <p className="mt-2 text-sm text-black/65">{copy.description}</p>
      </div>
      <AdminRoomsCrud initialRooms={rooms} locale={locale} />
    </div>
  );
}

