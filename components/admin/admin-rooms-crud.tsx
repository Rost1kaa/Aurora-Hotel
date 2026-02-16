"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PencilLine, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Room, RoomViewType } from "@/lib/data/types";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import { getLocalizedText, getRoomFieldTranslations } from "@/lib/i18n/room-content";
import type { Locale } from "@/lib/i18n/shared";

type RoomFormState = {
  nameKa: string;
  nameEn: string;
  slug: string;
  descriptionKa: string;
  descriptionEn: string;
  pricePerNight: string;
  capacity: string;
  sizeSqm: string;
  bedType: string;
  viewType: RoomViewType;
  featured: boolean;
  badges: string[];
  highlightsText: string;
  amenitiesText: string;
  images: string[];
  imageUrlInput: string;
};

type RoomApiResponse = {
  room?: Room;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

type UploadApiResponse = {
  url?: string;
  error?: string;
};

const emptyForm: RoomFormState = {
  nameKa: "",
  nameEn: "",
  slug: "",
  descriptionKa: "",
  descriptionEn: "",
  pricePerNight: "",
  capacity: "2",
  sizeSqm: "30",
  bedType: "Queen Bed",
  viewType: "Sea View",
  featured: false,
  badges: ["New"],
  highlightsText: "Configurable highlight",
  amenitiesText: "Wi-Fi",
  images: ["https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1600&q=80"],
  imageUrlInput: "",
};

const DEFAULT_BADGE_OPTIONS = [
  "New",
  "Discount",
  "Popular",
  "Sea View",
  "City View",
  "Garden View",
  "Family",
  "Business",
  "Limited Offer",
] as const;

type AdminRoomsCrudProps = {
  initialRooms: Room[];
  locale: Locale;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseList(value: string): string[] {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function toFormState(room: Room): RoomFormState {
  const name = getRoomFieldTranslations(room, "name");
  const description = getRoomFieldTranslations(room, "description");

  return {
    nameKa: name.ka,
    nameEn: name.en,
    slug: room.slug,
    descriptionKa: description.ka,
    descriptionEn: description.en,
    pricePerNight: String(room.pricePerNight),
    capacity: String(room.capacity),
    sizeSqm: String(room.sizeSqm),
    bedType: room.bedType,
    viewType: room.viewType,
    featured: room.featured,
    badges: [...room.badges],
    highlightsText: room.highlights.join("\n"),
    amenitiesText: room.amenities.join("\n"),
    images: [...room.images],
    imageUrlInput: "",
  };
}

export function AdminRoomsCrud({ initialRooms, locale }: AdminRoomsCrudProps) {
  const copy = getAdminMessages(locale).roomsCrud;
  const common = getAdminMessages(locale).common;
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [form, setForm] = useState<RoomFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRooms(initialRooms);
  }, [initialRooms]);

  const sortedRooms = useMemo(
    () =>
      [...rooms].sort((a, b) =>
        getLocalizedText(a.name, locale).localeCompare(getLocalizedText(b.name, locale)),
      ),
    [rooms, locale],
  );
  const badgeOptions = useMemo(
    () => Array.from(new Set([...DEFAULT_BADGE_OPTIONS, ...rooms.flatMap((room) => room.badges), ...form.badges])),
    [rooms, form.badges],
  );

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError(null);
  }

  function addImageUrl() {
    const value = form.imageUrlInput.trim();

    if (!value) {
      return;
    }

    try {
      const parsed = new URL(value);

      if (!parsed.protocol.startsWith("http")) {
        setError(copy.imageUrlProtocolError);
        return;
      }

      setForm((prev) => ({
        ...prev,
        images: [...prev.images, value],
        imageUrlInput: "",
      }));
      setError(null);
    } catch {
      setError(copy.imageUrlInvalidError);
    }
  }

  function removeImage(index: number) {
    if (form.images.length <= 1) {
      setError(copy.oneImageRequiredError);
      return;
    }

    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
    setError(null);
  }

  async function onUploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;

    if (!files || !files.length) {
      return;
    }

    setIsUploading(true);
    setError(null);

    const uploadedUrls: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const uploadFormData = new FormData();
        uploadFormData.append("file", file);

        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: uploadFormData,
        });

        const data = (await response.json().catch(() => null)) as UploadApiResponse | null;

        if (!response.ok || !data?.url) {
          throw new Error(data?.error ?? copy.uploadFailedError);
        }

        uploadedUrls.push(data.url);
      }

      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : copy.uploadFailedError);
    } finally {
      setIsUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function upsertRoom() {
    const nameKa = form.nameKa.trim();
    const nameEn = form.nameEn.trim();

    if ((!nameKa && !nameEn) || !form.slug.trim() || !form.pricePerNight.trim()) {
      setError(
        locale === "ka"
          ? "შეავსე მინიმუმ ერთი სახელი (KA ან EN), ასევე სლაგი და ფასი."
          : "Provide at least one name (KA or EN), plus slug and price.",
      );
      return;
    }

    const price = Number(form.pricePerNight);
    const capacity = Number(form.capacity);
    const sizeSqm = Number(form.sizeSqm);

    if (!Number.isFinite(price) || price < 1) {
      setError(copy.invalidPriceError);
      return;
    }

    if (!Number.isFinite(capacity) || capacity < 1) {
      setError(copy.invalidCapacityError);
      return;
    }

    if (!Number.isFinite(sizeSqm) || sizeSqm < 10) {
      setError(copy.invalidSizeError);
      return;
    }

    if (!form.images.length) {
      setError(copy.oneImageRequiredError);
      return;
    }

    const payload = {
      name: nameEn || nameKa,
      nameKa: nameKa || undefined,
      nameEn: nameEn || undefined,
      slug: form.slug.trim(),
      description: form.descriptionEn.trim() || form.descriptionKa.trim() || undefined,
      descriptionKa: form.descriptionKa.trim() || undefined,
      descriptionEn: form.descriptionEn.trim() || undefined,
      pricePerNight: price,
      capacity,
      sizeSqm,
      bedType: form.bedType.trim(),
      viewType: form.viewType,
      featured: form.featured,
      badges: [...form.badges],
      highlights: parseList(form.highlightsText),
      amenities: parseList(form.amenitiesText),
      images: [...form.images],
    };

    const endpoint = editingId ? `/api/admin/rooms/${editingId}` : "/api/admin/rooms";
    const method = editingId ? "PATCH" : "POST";

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as RoomApiResponse | null;

      if (!response.ok || !data?.room) {
        const fieldError = data?.fieldErrors ? Object.values(data.fieldErrors).flat()[0] : undefined;
        setError(fieldError ?? data?.error ?? copy.saveFailedError);
        return;
      }

      const savedRoom = data.room;

      if (editingId) {
        setRooms((current) => current.map((room) => (room.id === editingId ? savedRoom : room)));
      } else {
        setRooms((current) => [savedRoom, ...current]);
      }

      resetForm();
      router.refresh();
    } catch {
      setError(copy.unexpectedError);
    } finally {
      setIsSubmitting(false);
    }
  }

  function startEdit(room: Room) {
    setEditingId(room.id);
    setForm(toFormState(room));
    setError(null);
  }

  async function removeRoom(id: string) {
    const confirmed = window.confirm(copy.deleteConfirm);

    if (!confirmed) {
      return;
    }

    setDeletingId(id);
    setError(null);

    try {
      const response = await fetch(`/api/admin/rooms/${id}`, {
        method: "DELETE",
      });

      const data = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(data?.error ?? copy.deleteFailedError);
        return;
      }

      setRooms((current) => current.filter((room) => room.id !== id));

      if (editingId === id) {
        resetForm();
      }

      router.refresh();
    } catch {
      setError(copy.unexpectedError);
    } finally {
      setDeletingId(null);
    }
  }

  const isBusy = isSubmitting || isUploading || Boolean(deletingId);

  function toggleBadge(badge: string) {
    setForm((prev) => {
      const hasBadge = prev.badges.includes(badge);
      return {
        ...prev,
        badges: hasBadge ? prev.badges.filter((item) => item !== badge) : [...prev.badges, badge],
      };
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border-gray bg-white p-6">
        <h2 className="text-lg font-semibold text-brand-black">{editingId ? copy.editRoom : copy.createRoom}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
              {locale === "ka" ? "სახელი (KA)" : "Name (KA)"}
            </label>
            <Input
              value={form.nameKa}
              onChange={(event) => {
                const value = event.target.value;
                setForm((prev) => ({
                  ...prev,
                  nameKa: value,
                  slug: editingId ? prev.slug : slugify(prev.nameEn || value),
                }));
              }}
              placeholder={locale === "ka" ? "მაგ: ავრორა დელუქსი" : "Example: Aurora Deluxe"}
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
              {locale === "ka" ? "სახელი (EN)" : "Name (EN)"}
            </label>
            <Input
              value={form.nameEn}
              onChange={(event) => {
                const value = event.target.value;
                setForm((prev) => ({
                  ...prev,
                  nameEn: value,
                  slug: editingId ? prev.slug : slugify(value || prev.nameKa),
                }));
              }}
              placeholder="Aurora Deluxe"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.slug}</label>
            <Input
              value={form.slug}
              onChange={(event) => setForm((prev) => ({ ...prev, slug: slugify(event.target.value) }))}
              placeholder="aurora-deluxe"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
              {locale === "ka" ? "სრული აღწერა (KA)" : "Full Description (KA)"}
            </label>
            <textarea
              rows={4}
              value={form.descriptionKa}
              onChange={(event) => setForm((prev) => ({ ...prev, descriptionKa: event.target.value }))}
              className="w-full rounded-xl border border-border-gray px-4 py-3 text-sm text-brand-black placeholder:text-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2"
              placeholder={locale === "ka" ? "დეტალური აღწერა ქართულად..." : "Detailed description in Georgian..."}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
              {locale === "ka" ? "სრული აღწერა (EN)" : "Full Description (EN)"}
            </label>
            <textarea
              rows={4}
              value={form.descriptionEn}
              onChange={(event) => setForm((prev) => ({ ...prev, descriptionEn: event.target.value }))}
              className="w-full rounded-xl border border-border-gray px-4 py-3 text-sm text-brand-black placeholder:text-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2"
              placeholder="Detailed room description..."
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
              {copy.pricePerNight}
            </label>
            <Input
              type="number"
              min={1}
              value={form.pricePerNight}
              onChange={(event) => setForm((prev) => ({ ...prev, pricePerNight: event.target.value }))}
              placeholder="250"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.capacity}</label>
            <Input
              type="number"
              min={1}
              value={form.capacity}
              onChange={(event) => setForm((prev) => ({ ...prev, capacity: event.target.value }))}
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.sizeSqm}</label>
            <Input
              type="number"
              min={10}
              value={form.sizeSqm}
              onChange={(event) => setForm((prev) => ({ ...prev, sizeSqm: event.target.value }))}
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.bedType}</label>
            <Input
              value={form.bedType}
              onChange={(event) => setForm((prev) => ({ ...prev, bedType: event.target.value }))}
              placeholder="Queen Bed"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.viewType}</label>
            <Select
              value={form.viewType}
              onChange={(event) => setForm((prev) => ({ ...prev, viewType: event.target.value as RoomViewType }))}
            >
              <option value="Sea View">{copy.seaView}</option>
              <option value="City View">{copy.cityView}</option>
              <option value="Garden View">{copy.gardenView}</option>
            </Select>
          </div>
          <div className="flex items-end gap-2">
            <input
              id="featured-toggle"
              type="checkbox"
              checked={form.featured}
              onChange={(event) => setForm((prev) => ({ ...prev, featured: event.target.checked }))}
              className="h-4 w-4 rounded border-border-gray text-primary-red focus:ring-primary-red"
            />
            <label htmlFor="featured-toggle" className="text-sm font-medium text-brand-black">
              {copy.featuredOnHome}
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.badges}</label>
            <div className="flex flex-wrap gap-2 rounded-xl border border-border-gray p-3">
              {badgeOptions.map((badge) => {
                const active = form.badges.includes(badge);

                return (
                  <button
                    key={badge}
                    type="button"
                    onClick={() => toggleBadge(badge)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "border-primary-red bg-primary-red text-white"
                        : "border-border-gray bg-white text-brand-black hover:border-primary-red hover:text-primary-red"
                    }`}
                  >
                    {badge}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
              {copy.highlights}
            </label>
            <textarea
              rows={3}
              value={form.highlightsText}
              onChange={(event) => setForm((prev) => ({ ...prev, highlightsText: event.target.value }))}
              className="w-full rounded-xl border border-border-gray px-4 py-3 text-sm text-brand-black placeholder:text-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-black/55">
              {copy.amenities}
            </label>
            <textarea
              rows={3}
              value={form.amenitiesText}
              onChange={(event) => setForm((prev) => ({ ...prev, amenitiesText: event.target.value }))}
              className="w-full rounded-xl border border-border-gray px-4 py-3 text-sm text-brand-black placeholder:text-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2"
            />
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-border-gray p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black/55">{copy.roomImages}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            {form.images.map((imageUrl, index) => (
              <div key={`${imageUrl}-${index}`} className="flex items-center gap-2 rounded-lg border border-border-gray px-3 py-2 text-xs">
                <a href={imageUrl} target="_blank" rel="noreferrer" className="max-w-[220px] truncate text-primary-red hover:underline">
                  {copy.image} {index + 1}
                </a>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="text-black/55 hover:text-primary-red"
                  aria-label={`${copy.removeImageAria} ${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
            <Input
              value={form.imageUrlInput}
              onChange={(event) => setForm((prev) => ({ ...prev, imageUrlInput: event.target.value }))}
              placeholder={copy.pasteImageUrl}
            />
            <Button type="button" variant="secondary" onClick={addImageUrl} disabled={isBusy}>
              {copy.addUrl}
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={onUploadFiles}
              className="text-xs"
              disabled={isBusy}
            />
            <p className="inline-flex items-center gap-1 text-xs text-black/55">
              <Upload className="h-3.5 w-3.5" />
              {copy.cloudinaryUpload}
            </p>
          </div>
        </div>

        {error ? <p className="mt-4 rounded-xl bg-primary-red/10 px-4 py-3 text-sm text-primary-red">{error}</p> : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={upsertRoom} disabled={isBusy}>
            <Plus className="mr-2 h-4 w-4" />
            {isSubmitting ? copy.saving : isUploading ? copy.uploading : editingId ? copy.saveChanges : copy.addRoom}
          </Button>
          {editingId ? (
            <Button variant="secondary" onClick={resetForm} disabled={isBusy}>
              {copy.cancel}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-gray bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-border-gray bg-neutral-bg text-xs uppercase tracking-[0.14em] text-black/55">
            <tr>
              <th className="px-4 py-3">{copy.tableRoom}</th>
              <th className="px-4 py-3">{copy.tableSlug}</th>
              <th className="px-4 py-3">{copy.tableView}</th>
              <th className="px-4 py-3">{copy.tableCapacity}</th>
              <th className="px-4 py-3">{copy.tablePrice}</th>
              <th className="px-4 py-3">{copy.tableFeatured}</th>
              <th className="px-4 py-3 text-right">{copy.tableActions}</th>
            </tr>
          </thead>
          <tbody>
            {sortedRooms.map((room) => (
              <tr key={room.id} className="border-b border-border-gray last:border-b-0">
                <td className="px-4 py-3 font-medium text-brand-black">{getLocalizedText(room.name, locale)}</td>
                <td className="px-4 py-3 text-black/65">{room.slug}</td>
                <td className="px-4 py-3 text-black/65">{room.viewType}</td>
                <td className="px-4 py-3 text-black/65">{room.capacity}</td>
                <td className="px-4 py-3 text-black/65">₾{room.pricePerNight}</td>
                <td className="px-4 py-3 text-black/65">{room.featured ? common.yes : common.no}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="rounded-lg border border-border-gray p-2 text-black/70 transition hover:border-primary-red hover:text-primary-red disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={() => startEdit(room)}
                      aria-label={`${copy.editAria} ${getLocalizedText(room.name, locale)}`}
                      disabled={isBusy}
                    >
                      <PencilLine className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="rounded-lg border border-border-gray p-2 text-black/70 transition hover:border-primary-red hover:text-primary-red disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={() => removeRoom(room.id)}
                      aria-label={`${copy.deleteAria} ${getLocalizedText(room.name, locale)}`}
                      disabled={isBusy}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
