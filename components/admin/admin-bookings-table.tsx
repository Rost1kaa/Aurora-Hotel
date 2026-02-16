"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Select } from "@/components/ui/select";
import type { Booking, BookingStatus } from "@/lib/data/types";
import { cn } from "@/lib/utils";

type BookingsTableLabels = {
  reference: string;
  guest: string;
  room: string;
  dates: string;
  guests: string;
  status: string;
  contacted: string;
  actions: string;
  to: string;
  noBookings: string;
  statusPending: string;
  statusContacted: string;
  statusConfirmed: string;
  statusCancelled: string;
  deleteConfirm: string;
  saveFailed: string;
  deleteFailed: string;
};

type BookingApiResponse = {
  booking?: Booking;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

const statusStyles: Record<BookingStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  contacted: "border-blue-200 bg-blue-50 text-blue-700",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-zinc-200 bg-zinc-100 text-zinc-700",
};

type AdminBookingsTableProps = {
  initialBookings: Booking[];
  roomLabels: Record<string, string>;
  labels: BookingsTableLabels;
};

export function AdminBookingsTable({ initialBookings, roomLabels, labels }: AdminBookingsTableProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = useMemo<Record<BookingStatus, string>>(
    () => ({
      pending: labels.statusPending,
      contacted: labels.statusContacted,
      confirmed: labels.statusConfirmed,
      cancelled: labels.statusCancelled,
    }),
    [labels],
  );

  async function patchBooking(id: string, patch: Partial<Pick<Booking, "status" | "contacted">>) {
    setUpdatingId(id);
    setError(null);

    try {
      const response = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(patch),
      });

      const data = (await response.json().catch(() => null)) as BookingApiResponse | null;

      if (!response.ok || !data?.booking) {
        const fieldError = data?.fieldErrors ? Object.values(data.fieldErrors).flat()[0] : undefined;
        setError(fieldError ?? data?.error ?? labels.saveFailed);
        return;
      }

      setBookings((current) => current.map((booking) => (booking.id === id ? data.booking! : booking)));
      router.refresh();
    } catch {
      setError(labels.saveFailed);
    } finally {
      setUpdatingId(null);
    }
  }

  async function onDelete(id: string) {
    const confirmed = window.confirm(labels.deleteConfirm);

    if (!confirmed) {
      return;
    }

    setDeletingId(id);
    setError(null);

    try {
      const response = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(data?.error ?? labels.deleteFailed);
        return;
      }

      setBookings((current) => current.filter((booking) => booking.id !== id));
      router.refresh();
    } catch {
      setError(labels.deleteFailed);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error ? <p className="rounded-xl bg-primary-red/10 px-4 py-3 text-sm text-primary-red">{error}</p> : null}

      <div className="overflow-x-auto rounded-2xl border border-border-gray bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-border-gray bg-neutral-bg text-xs uppercase tracking-[0.14em] text-black/55">
            <tr>
              <th className="px-4 py-3">{labels.reference}</th>
              <th className="px-4 py-3">{labels.guest}</th>
              <th className="px-4 py-3">{labels.room}</th>
              <th className="px-4 py-3">{labels.dates}</th>
              <th className="px-4 py-3">{labels.guests}</th>
              <th className="px-4 py-3">{labels.contacted}</th>
              <th className="px-4 py-3">{labels.status}</th>
              <th className="px-4 py-3 text-right">{labels.actions}</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length ? (
              bookings.map((booking) => {
                const isBusy = updatingId === booking.id || deletingId === booking.id;

                return (
                  <tr key={booking.id} className="border-b border-border-gray last:border-b-0">
                    <td className="px-4 py-3 font-semibold text-brand-black">{booking.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-brand-black">{booking.fullName}</p>
                      <p className="text-xs text-black/55">{booking.email}</p>
                      <p className="text-xs text-black/55">{booking.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-black/70">{roomLabels[booking.roomSlug] ?? booking.roomSlug}</td>
                    <td className="px-4 py-3 text-black/70">
                      {booking.checkIn} {labels.to} {booking.checkOut}
                    </td>
                    <td className="px-4 py-3 text-black/70">{booking.guests}</td>
                    <td className="px-4 py-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-black/70">
                        <input
                          type="checkbox"
                          checked={booking.contacted}
                          disabled={isBusy}
                          onChange={(event) => {
                            const checked = event.target.checked;
                            const patch: Partial<Pick<Booking, "status" | "contacted">> = {
                              contacted: checked,
                            };

                            if (checked && booking.status === "pending") {
                              patch.status = "contacted";
                            }

                            if (!checked && booking.status === "contacted") {
                              patch.status = "pending";
                            }

                            void patchBooking(booking.id, patch);
                          }}
                          className="h-4 w-4 rounded border-border-gray text-primary-red focus:ring-primary-red"
                        />
                        {labels.contacted}
                      </label>
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className={cn(
                          "inline-flex min-w-[160px] items-center rounded-full border px-3 py-1",
                          statusStyles[booking.status],
                        )}
                      >
                        <Select
                          className="h-8 border-0 bg-transparent px-0 py-0 text-xs font-semibold uppercase tracking-wide focus-visible:ring-0"
                          value={booking.status}
                          disabled={isBusy}
                          onChange={(event) => {
                            const nextStatus = event.target.value as BookingStatus;
                            const nextContacted = nextStatus === "pending" ? false : true;
                            void patchBooking(booking.id, { status: nextStatus, contacted: nextContacted });
                          }}
                        >
                          <option value="pending">{statusLabels.pending}</option>
                          <option value="contacted">{statusLabels.contacted}</option>
                          <option value="confirmed">{statusLabels.confirmed}</option>
                          <option value="cancelled">{statusLabels.cancelled}</option>
                        </Select>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => void onDelete(booking.id)}
                          disabled={isBusy}
                          className="rounded-lg border border-border-gray p-2 text-black/70 transition hover:border-primary-red hover:text-primary-red disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label="Delete booking"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className="px-4 py-6 text-black/60" colSpan={8}>
                  {labels.noBookings}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
