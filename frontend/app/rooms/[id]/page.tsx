
"use client";

import { Suspense, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock3,
  Check,
} from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PublicLayout from "@/components/public/PublicLayout";
import api from "@/services/api";

interface Facility {
  id: number;
  name: string;
  description?: string;
}

type DemandLevel = "low" | "medium" | "high";

interface Room {
  id: number;
  room_code: string;
  room_name: string;
  building: string;
  floor: number | null;
  capacity: number;
  description: string | null;
  image: string | null;
  images?:
    | (
        | string
        | {
            image?: string | null;
            path?: string | null;
            url?: string | null;
          }
      )[]
    | null;
  status: "available" | "maintenance" | "inactive";
  facilities: Facility[];
  recent_reservations_count: number;
  demand_level: DemandLevel;
}

const demandConfig: Record<
  DemandLevel,
  { label: string; dot: string; badge: string }
> = {
  low: {
    label: "Rendah",
    dot: "bg-emerald-500",
    badge: "border-emerald-100 bg-emerald-50 text-emerald-700",
  },
  medium: {
    label: "Sedang",
    dot: "bg-amber-500",
    badge: "border-amber-100 bg-amber-50 text-amber-700",
  },
  high: {
    label: "Tinggi",
    dot: "bg-red-500",
    badge: "border-red-100 bg-red-50 text-red-700",
  },
};

const pickerButtonClass =
  "flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-700 transition hover:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-violet-100";

const pickerPanelClass =
  "absolute z-30 mt-2 w-full rounded-xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60";

function formatDate(value: string) {
  if (!value) return "";

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function DatePicker({
  value,
  onChange,
  min,
}: {
  value: string;
  onChange: (value: string) => void;
  min: string;
}) {
  const [open, setOpen] = useState(false);

  const selectedDate = value
    ? new Date(
        Number(value.slice(0, 4)),
        Number(value.slice(5, 7)) - 1,
        Number(value.slice(8, 10))
      )
    : new Date();

  const [viewDate, setViewDate] = useState(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );

  useEffect(() => {
    if (!value) return;

    const date = new Date(
      Number(value.slice(0, 4)),
      Number(value.slice(5, 7)) - 1,
      1
    );

    setViewDate(date);
  }, [value]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const minDate = new Date(
    Number(min.slice(0, 4)),
    Number(min.slice(5, 7)) - 1,
    Number(min.slice(8, 10))
  );

  const monthLabel = viewDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const weekdays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  const previousMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const isPreviousMonthDisabled =
    year < minDate.getFullYear() ||
    (year === minDate.getFullYear() &&
      month <= minDate.getMonth());

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={pickerButtonClass}
      >
        <span className="flex items-center gap-3">
          <CalendarDays className="h-5 w-5 text-[#6D28D9]" />
          <span className={value ? "text-slate-700" : "text-slate-400"}>
            {value ? formatDate(value) : "Pilih tanggal reservasi"}
          </span>
        </span>

        <ChevronRight
          className={`h-4 w-4 text-slate-400 transition ${
            open ? "rotate-90" : ""
          }`}
        />
      </button>

      {open && (
        <div className={pickerPanelClass}>
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              disabled={isPreviousMonthDisabled}
              onClick={previousMonth}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-violet-50 hover:text-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <p className="text-sm font-semibold capitalize text-slate-800">
              {monthLabel}
            </p>

            <button
              type="button"
              onClick={nextMonth}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-violet-50 hover:text-[#6D28D9]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {weekdays.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-medium text-slate-400"
              >
                {day}
              </div>
            ))}

            {Array.from({ length: firstDay }).map((_, index) => (
              <div key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;

              const date = new Date(year, month, day);
              const dateString = getLocalDateString(date);

              const isSelected = value === dateString;
              const isDisabled = dateString < min;

              const isToday =
                dateString === getLocalDateString(new Date());

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    onChange(dateString);
                    setOpen(false);
                  }}
                  className={`flex h-9 items-center justify-center rounded-lg text-sm transition ${
                    isSelected
                      ? "bg-[#6D28D9] font-semibold text-white shadow-sm"
                      : isDisabled
                        ? "cursor-not-allowed text-slate-300"
                        : isToday
                          ? "border border-[#6D28D9] font-semibold text-[#6D28D9] hover:bg-violet-50"
                          : "text-slate-700 hover:bg-violet-50 hover:text-[#6D28D9]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                const today = getLocalDateString(new Date());
                onChange(today);
                setOpen(false);
              }}
              className="w-full rounded-lg bg-violet-50 py-2 text-sm font-semibold text-[#6D28D9] transition hover:bg-violet-100"
            >
              Hari ini
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TimePicker({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);

  const times: string[] = [];

  for (let minutes = 7 * 60 + 30; minutes <= 19 * 60; minutes += 30) {
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;

    times.push(
      `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
    );
  }

  // Tetap tampilkan waktu dari parameter URL jika di luar pilihan standar.
  if (value && !times.includes(value)) {
    times.push(value);
    times.sort();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={pickerButtonClass}
      >
        <span className="flex items-center gap-3">
          <Clock3 className="h-5 w-5 text-[#6D28D9]" />
          <span className={value ? "text-slate-700" : "text-slate-400"}>
            {value || placeholder}
          </span>
        </span>

        <ChevronRight
          className={`h-4 w-4 text-slate-400 transition ${
            open ? "rotate-90" : ""
          }`}
        />
      </button>

      {open && (
        <div className={pickerPanelClass}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Pilih waktu
          </p>

          <div className="grid max-h-52 grid-cols-3 gap-2 overflow-y-auto pr-1">
            {times.map((time) => {
              const isSelected = value === time;

              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => {
                    onChange(time);
                    setOpen(false);
                  }}
                  className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2.5 text-sm transition ${
                    isSelected
                      ? "bg-[#6D28D9] font-semibold text-white"
                      : "bg-slate-50 text-slate-700 hover:bg-violet-50 hover:text-[#6D28D9]"
                  }`}
                >
                  {time}
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function RoomDetailContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params.id;

  const backHref =
    searchParams.get("from") === "home" ? "/" : "/rooms";

  const backLabel =
    searchParams.get("from") === "home"
      ? "Kembali ke Beranda"
      : "Kembali ke Katalog";

  const [room, setRoom] = useState<Room | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reservationDate, setReservationDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [purpose, setPurpose] = useState("");
  const [participantCount, setParticipantCount] = useState("1");

  const [submitting, setSubmitting] = useState(false);
  const [reservationMessage, setReservationMessage] = useState("");
  const [reservationError, setReservationError] = useState("");

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const response = await api.get(`/rooms/${id}`);
        setRoom(response.data.data);
      } catch (err) {
        console.error("Detail room error:", err);
        setError("Ruangan tidak ditemukan atau gagal dimuat.");
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
  }, [id]);

  const roomImages = room
    ? (() => {
        const images = (room.images ?? [])
          .map((item) => {
            if (typeof item === "string") return item;
            return item.url || item.path || item.image || "";
          })
          .filter(Boolean);

        const allImages =
          images.length > 0
            ? images
            : room.image
              ? [room.image]
              : [];

        return allImages.filter(
          (image, index, all) => all.indexOf(image) === index
        );
      })()
    : [];

  const getImageUrl = (image: string) =>
    image.startsWith("http://") || image.startsWith("https://")
      ? image
      : `http://127.0.0.1:8000/storage/${image.replace(/^\/+/, "")}`;

  useEffect(() => {
    setActiveImageIndex(0);
  }, [room?.id]);

  useEffect(() => {
    if (roomImages.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveImageIndex(
        (current) => (current + 1) % roomImages.length
      );
    }, 4000);

    return () => window.clearInterval(interval);
  }, [roomImages.length]);

  useEffect(() => {
    const date = searchParams.get("date");
    const start = searchParams.get("start");
    const end = searchParams.get("end");
    const participants = searchParams.get("participants");
    const purposeValue = searchParams.get("purpose");

    if (date) setReservationDate(date);
    if (start) setStartTime(start);
    if (end) setEndTime(end);
    if (participants) setParticipantCount(participants);
    if (purposeValue) setPurpose(purposeValue);
  }, [searchParams]);

  const statusLabel = (status: Room["status"]) => {
    if (status === "available") return "Tersedia";
    if (status === "maintenance") return "Maintenance";
    return "Tidak Aktif";
  };

  const getToday = () => getLocalDateString(new Date());

  const handleReservation = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setReservationMessage("");
    setReservationError("");

    if (!room) return;

    const participantNumber = Number(participantCount);

    if (!participantCount || participantNumber < 1) {
      setReservationError("Jumlah peserta minimal 1 orang.");
      return;
    }

    if (participantNumber > room.capacity) {
      setReservationError(
        `Jumlah peserta melebihi kapasitas ruangan (${room.capacity} orang).`
      );
      return;
    }

    if (!reservationDate) {
      setReservationError("Silakan pilih tanggal reservasi.");
      return;
    }

    if (!startTime || !endTime) {
      setReservationError("Silakan pilih jam mulai dan jam selesai.");
      return;
    }

    if (startTime >= endTime) {
      setReservationError("Jam selesai harus setelah jam mulai.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/reservations", {
        room_id: room.id,
        reservation_date: reservationDate,
        start_time: startTime,
        end_time: endTime,
        purpose: purpose,
        participant_count: participantNumber,
      });

      setReservationMessage(
        response.data.message || "Reservasi berhasil diajukan."
      );

      setReservationDate("");
      setStartTime("");
      setEndTime("");
      setPurpose("");
      setParticipantCount("1");
    } catch (err: any) {
      console.log("Reservation error:", err.response?.data);

      const data = err.response?.data;
      const errors = data?.errors;

      if (errors && typeof errors === "object") {
        const firstError = Object.values(errors).flat()[0];

        setReservationError(
          firstError ? String(firstError) : "Validasi reservasi gagal."
        );
      } else {
        setReservationError(
          data?.message ||
            "Reservasi gagal diajukan. Periksa koneksi dan login."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const demand =
    demandConfig[room?.demand_level ?? "low"] ?? demandConfig.low;

  return (
    <PublicLayout>
      <section className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
          {loading && (
            <div className="py-20 text-center text-slate-500">
              Memuat detail ruangan...
            </div>
          )}

          {!loading && error && (
            <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
              {error}
            </div>
          )}

          {!loading && room && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* Room Image Gallery */}
              <div
                className="group relative h-72 overflow-hidden bg-slate-100 md:h-96"
                onTouchStart={(event) => {
                  const touchStartX = event.touches[0].clientX;
                  event.currentTarget.dataset.touchStartX =
                    String(touchStartX);
                }}
                onTouchEnd={(event) => {
                  if (roomImages.length <= 1) return;

                  const startX = Number(
                    event.currentTarget.dataset.touchStartX || 0
                  );

                  const endX = event.changedTouches[0].clientX;
                  const difference = startX - endX;

                  if (Math.abs(difference) > 40) {
                    setActiveImageIndex((current) =>
                      difference > 0
                        ? (current + 1) % roomImages.length
                        : (current - 1 + roomImages.length) %
                          roomImages.length
                    );
                  }
                }}
              >
                {roomImages.length > 0 ? (
                  <>
                    <img
                      src={getImageUrl(
                        roomImages[activeImageIndex] || roomImages[0]
                      )}
                      alt={`${room.room_name} - gambar ${
                        activeImageIndex + 1
                      }`}
                      className="h-full w-full object-cover"
                    />

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                    {roomImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label="Gambar sebelumnya"
                          onClick={() =>
                            setActiveImageIndex(
                              (current) =>
                                (current - 1 + roomImages.length) %
                                roomImages.length
                            )
                          }
                          className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-slate-800 opacity-0 shadow-md transition group-hover:opacity-100 focus:opacity-100"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>

                        <button
                          type="button"
                          aria-label="Gambar berikutnya"
                          onClick={() =>
                            setActiveImageIndex(
                              (current) =>
                                (current + 1) % roomImages.length
                            )
                          }
                          className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-slate-800 opacity-0 shadow-md transition group-hover:opacity-100 focus:opacity-100"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </>
                    )}

                    {roomImages.length > 1 && (
                      <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-1.5 px-4">
                        {roomImages.map((_, index) => (
                          <button
                            key={index}
                            type="button"
                            aria-label={`Tampilkan gambar ${index + 1}`}
                            onClick={() => setActiveImageIndex(index)}
                            className={`h-1 rounded-full transition-all duration-300 ${
                              index === activeImageIndex
                                ? "w-8 bg-white shadow-sm"
                                : "w-4 bg-white/60 hover:bg-white/90"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-slate-400">
                    <svg
                      className="mx-auto h-16 w-16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M3 21h18M5 21V7l7-4 7 4v14" />
                      <path d="M9 21v-6h6v6" />
                    </svg>
                    <p className="mt-3">Foto Ruangan</p>
                  </div>
                )}
              </div>

              {/* Room Information */}
              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-[#6D28D9]">
                      {room.room_code}
                    </p>

                    <h1 className="mt-2 text-3xl font-bold text-slate-900">
                      {room.room_name}
                    </h1>

                    {/* Demand Indicator */}
                    <div className="mt-4">
                      <span
                        title={`${room.recent_reservations_count ?? 0} reservasi disetujui dalam 30 hari terakhir`}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${demand.badge}`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${demand.dot}`}
                        />
                        {demand.label}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-medium ${
                      room.status === "available"
                        ? "bg-green-50 text-green-700"
                        : room.status === "maintenance"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {statusLabel(room.status)}
                  </span>
                </div>

                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">Gedung</p>
                    <p className="mt-2 font-semibold text-slate-900">
                      {room.building}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">Lantai</p>
                    <p className="mt-2 font-semibold text-slate-900">
                      {room.floor ?? "-"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-5">
                    <p className="text-sm text-slate-500">Kapasitas</p>
                    <p className="mt-2 font-semibold text-slate-900">
                      {room.capacity} orang
                    </p>
                  </div>
                </div>

                {/* Description */}
                <div className="mt-8">
                  <h2 className="text-xl font-bold text-slate-900">
                    Deskripsi Ruangan
                  </h2>

                  <p className="mt-3 leading-relaxed text-slate-600">
                    {room.description || "Belum ada deskripsi ruangan."}
                  </p>
                </div>

                {/* Facilities */}
                <div className="mt-8">
                  <h2 className="text-xl font-bold text-slate-900">
                    Fasilitas
                  </h2>

                  {room.facilities?.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {room.facilities.map((facility) => (
                        <span
                          key={facility.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700"
                        >
                          {facility.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-slate-500">
                      Belum ada fasilitas yang terdaftar.
                    </p>
                  )}
                </div>

                {/* Reservation Form */}
                <div className="mt-10 border-t border-slate-200 pt-8">
                  <h2 className="text-2xl font-bold text-slate-900">
                    Ajukan Reservasi
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Lengkapi formulir berikut untuk mengajukan pemesanan
                    ruangan.
                  </p>

                  {room.status === "available" ? (
                    <form
                      onSubmit={handleReservation}
                      className="mt-6 space-y-5"
                    >
                      {/* Tanggal Reservasi */}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Tanggal Reservasi
                        </label>

                        <DatePicker
                          value={reservationDate}
                          onChange={setReservationDate}
                          min={getToday()}
                        />
                      </div>

                      {/* Jam Mulai dan Selesai */}
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700">
                            Jam Mulai
                          </label>

                          <TimePicker
                            value={startTime}
                            onChange={setStartTime}
                            placeholder="Pilih jam mulai"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700">
                            Jam Selesai
                          </label>

                          <TimePicker
                            value={endTime}
                            onChange={setEndTime}
                            placeholder="Pilih jam selesai"
                          />
                        </div>
                      </div>

                      {/* Jumlah Peserta */}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Jumlah Peserta
                        </label>

                        <input
                          type="number"
                          required
                          min={1}
                          max={room.capacity}
                          value={participantCount}
                          onChange={(e) =>
                            setParticipantCount(e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition hover:border-[#6D28D9] focus:border-[#6D28D9] focus:ring-2 focus:ring-violet-100"
                        />

                        <p className="mt-1 text-xs text-slate-500">
                          Maksimal {room.capacity} orang.
                        </p>
                      </div>

                      {/* Tujuan Reservasi */}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Tujuan Reservasi
                        </label>

                        <textarea
                          required
                          maxLength={1000}
                          rows={4}
                          value={purpose}
                          onChange={(e) => setPurpose(e.target.value)}
                          placeholder="Contoh: Rapat organisasi, seminar, kegiatan akademik..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition hover:border-[#6D28D9] focus:border-[#6D28D9] focus:ring-2 focus:ring-violet-100"
                        />
                      </div>

                      {reservationError && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                          {reservationError}
                        </div>
                      )}

                      {reservationMessage && (
                        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                          <p>{reservationMessage}</p>

                          <button
                            type="button"
                            onClick={() => router.push("/reservations")}
                            className="mt-3 font-semibold underline"
                          >
                            Lihat Reservasi Saya
                          </button>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-xl bg-[#A3E635] px-6 py-3 font-semibold text-[#1E293B] transition hover:bg-[#95D52C] disabled:cursor-not-allowed disabled:bg-slate-400"
                      >
                        {submitting
                          ? "Mengirim Pengajuan..."
                          : "Ajukan Reservasi"}
                      </button>
                    </form>
                  ) : (
                    <div className="mt-6 rounded-xl bg-amber-50 p-5 text-amber-700">
                      Ruangan ini sedang tidak tersedia untuk reservasi.
                    </div>
                  )}
                </div>

                {/* Back Button */}
                <div className="mt-10 border-t border-slate-200 pt-6">
                  <Link
                    href={backHref}
                    className="inline-block rounded-xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                  >
                    {backLabel}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

export default function RoomDetailPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center">Memuat halaman...</div>}
    >
      <RoomDetailContent />
    </Suspense>
  );
}
