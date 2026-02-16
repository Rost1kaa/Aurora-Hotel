import { getRooms } from "@/lib/data/repository";
import { getBookingsData } from "@/lib/data/bookings-repository";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function AdminDashboardPage() {
  const locale = await getRequestLocale();
  const copy = getAdminMessages(locale).dashboard;
  const statusCopy = getAdminMessages(locale).bookingsPage;
  const rooms = await getRooms();
  const bookings = await getBookingsData();
  const statusLabels: Record<string, string> = {
    pending: statusCopy.statusPending,
    contacted: locale === "ka" ? "დავუკავშირდით" : "Contacted",
    confirmed: statusCopy.statusConfirmed,
    cancelled: statusCopy.statusCancelled,
  };

  const pendingCount = bookings.filter((booking) => booking.status === "pending").length;
  const confirmedCount = bookings.filter((booking) => booking.status === "confirmed").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-black">{copy.title}</h1>
        <p className="mt-2 text-sm text-black/65">{copy.description}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-border-gray bg-white p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-black/45">{copy.cards.totalRooms}</p>
          <p className="mt-2 text-3xl font-semibold text-brand-black">{rooms.length}</p>
        </div>
        <div className="rounded-2xl border border-border-gray bg-white p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-black/45">{copy.cards.bookings}</p>
          <p className="mt-2 text-3xl font-semibold text-brand-black">{bookings.length}</p>
        </div>
        <div className="rounded-2xl border border-border-gray bg-white p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-black/45">{copy.cards.pending}</p>
          <p className="mt-2 text-3xl font-semibold text-brand-black">{pendingCount}</p>
        </div>
        <div className="rounded-2xl border border-border-gray bg-white p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-black/45">{copy.cards.confirmed}</p>
          <p className="mt-2 text-3xl font-semibold text-brand-black">{confirmedCount}</p>
        </div>
      </div>
      <div className="rounded-2xl border border-border-gray bg-white p-6">
        <h2 className="text-lg font-semibold text-brand-black">{copy.recentBookings}</h2>
        <ul className="mt-4 space-y-3 text-sm text-black/70">
          {bookings.slice(0, 5).length ? (
            bookings.slice(0, 5).map((booking) => (
              <li key={booking.id} className="rounded-xl border border-border-gray px-4 py-3">
                <span className="font-medium text-brand-black">{booking.fullName}</span> - {booking.roomSlug} (
                {statusLabels[booking.status] ?? booking.status})
              </li>
            ))
          ) : (
            <li className="rounded-xl border border-border-gray px-4 py-3">{copy.noBookings}</li>
          )}
        </ul>
      </div>
    </div>
  );
}

