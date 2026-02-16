import { AdminBookingsTable } from "@/components/admin/admin-bookings-table";
import { getBookingsData } from "@/lib/data/bookings-repository";
import { getRooms } from "@/lib/data/repository";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import { getLocalizedText } from "@/lib/i18n/room-content";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function AdminBookingsPage() {
  const locale = await getRequestLocale();
  const copy = getAdminMessages(locale).bookingsPage;
  const rooms = await getRooms();
  const bookings = await getBookingsData();
  const roomLabels = Object.fromEntries(rooms.map((room) => [room.slug, getLocalizedText(room.name, locale)]));
  const labels = {
    reference: copy.reference,
    guest: copy.guest,
    room: copy.room,
    dates: copy.dates,
    guests: copy.guests,
    status: copy.status,
    contacted: locale === "ka" ? "დავუკავშირდი" : "Contacted",
    actions: locale === "ka" ? "ქმედებები" : "Actions",
    to: copy.to,
    noBookings: locale === "ka" ? "ჯავშნები ჯერ არ არის." : "No bookings yet.",
    statusPending: copy.statusPending,
    statusContacted: locale === "ka" ? "დავუკავშირდი" : "Contacted",
    statusConfirmed: copy.statusConfirmed,
    statusCancelled: copy.statusCancelled,
    deleteConfirm: locale === "ka" ? "ამ ჯავშნის წაშლა გინდა?" : "Delete this booking?",
    saveFailed: locale === "ka" ? "ჯავშნის განახლება ვერ მოხერხდა." : "Failed to update booking.",
    deleteFailed: locale === "ka" ? "ჯავშნის წაშლა ვერ მოხერხდა." : "Failed to delete booking.",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-black">{copy.title}</h1>
        <p className="mt-2 text-sm text-black/65">{copy.description}</p>
      </div>
      <AdminBookingsTable initialBookings={bookings} roomLabels={roomLabels} labels={labels} />
    </div>
  );
}
