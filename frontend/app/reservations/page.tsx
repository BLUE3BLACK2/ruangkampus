
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import PublicLayout from "@/components/public/PublicLayout";
import api from "@/services/api";

interface Room {
  room_code: string;
  room_name: string;
  building: string;
}

interface Reservation {
  id: number;
  reservation_code: string;
  reservation_date: string;
  start_time: string;
  end_time: string;
  purpose: string;
  participant_count: number;
  status: "pending" | "approved" | "rejected" | "cancelled";
  admin_notes: string | null;
  room?: Room;
}

interface ReservationApiResponse {
  data?: Reservation[];
  message?: string;
}

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelLoading, setCancelLoading] = useState<number | null>(null);

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<ReservationApiResponse>(
        "/reservations",
        {
          params: {
            per_page: 100,
          },
        }
      );

      const reservationData = response.data?.data;

      if (!Array.isArray(reservationData)) {
        setReservations([]);
        return;
      }

      // Tampilkan reservasi terbaru terlebih dahulu.
      const sortedReservations = [...reservationData].sort(
        (a, b) => b.id - a.id
      );

      setReservations(sortedReservations);
    } catch (err: unknown) {
      const errorMessage =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data
          ? String(err.response.data.message)
          : "Gagal memuat data reservasi. Silakan login kembali.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const handleCancel = async (id: number) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin membatalkan reservasi ini?"
    );

    if (!confirmed) return;

    setCancelLoading(id);
    setError("");

    try {
      const response = await api.patch(`/reservations/${id}/cancel`);

      window.alert(
        response.data.message || "Reservasi berhasil dibatalkan."
      );

      await fetchReservations();
    } catch (err: unknown) {
      const errorData =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response
          ? err.response.data
          : null;

      let errorMessage = "Reservasi gagal dibatalkan.";

      if (
        typeof errorData === "object" &&
        errorData !== null &&
        "message" in errorData
      ) {
        errorMessage = String(errorData.message);
      }

      if (
        typeof errorData === "object" &&
        errorData !== null &&
        "errors" in errorData &&
        typeof errorData.errors === "object" &&
        errorData.errors !== null
      ) {
        const firstError = Object.values(errorData.errors)
          .flat()
          .find(Boolean);

        if (firstError) {
          errorMessage = String(firstError);
        }
      }

      setError(errorMessage);
    } finally {
      setCancelLoading(null);
    }
  };

  const statusLabel = (status: Reservation["status"]) => {
    switch (status) {
      case "pending":
        return "Menunggu Persetujuan";
      case "approved":
        return "Disetujui";
      case "rejected":
        return "Ditolak";
      case "cancelled":
        return "Dibatalkan";
      default:
        return status;
    }
  };

  const statusStyle = (status: Reservation["status"]) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-700";
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "cancelled":
        return "bg-slate-100 text-slate-600";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Periksa apakah waktu mulai reservasi sudah lewat.
  const hasReservationStarted = (reservation: Reservation) => {
    const [year, month, day] = reservation.reservation_date
      .split("-")
      .map(Number);

    const [hours, minutes, seconds = 0] = reservation.start_time
      .split(":")
      .map(Number);

    const startDateTime = new Date(
      year,
      month - 1,
      day,
      hours,
      minutes,
      seconds
    );

    return startDateTime.getTime() <= Date.now();
  };

  return (
    <PublicLayout>
      <section className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Reservasi Saya
              </h1>

              <p className="mt-2 text-slate-500">
                Daftar pengajuan dan status reservasi ruangan Anda.
              </p>
            </div>

            <Link
              href="/rooms"
              className="rounded-xl bg-[#A3E635] px-5 py-3 text-sm font-semibold text-[#1E293B] transition hover:bg-[#95D52C]"
            >
              Cari Ruangan
            </Link>
          </div>

          {loading && (
            <div className="py-20 text-center text-slate-500">
              Memuat reservasi...
            </div>
          )}

          {!loading && error && (
            <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
              {error}

              <button
                type="button"
                onClick={fetchReservations}
                className="ml-3 font-semibold underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!loading && !error && reservations.length === 0 && (
            <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">
                Belum Ada Reservasi
              </h2>

              <p className="mt-3 text-slate-500">
                Anda belum mengajukan reservasi ruangan.
              </p>

              <Link
                href="/rooms"
                className="mt-6 inline-block rounded-xl bg-[#A3E635] px-6 py-3 font-semibold text-[#1E293B] transition hover:bg-[#95D52C]"
              >
                Jelajahi Ruangan
              </Link>
            </div>
          )}

          {!loading && !error && reservations.length > 0 && (
            <div className="mt-8 space-y-6">
              {reservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="p-6 md:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-[#6D28D9]">
                          {reservation.reservation_code}
                        </p>

                        <h2 className="mt-2 text-xl font-bold text-slate-900">
                          {reservation.room?.room_name ||
                            "Ruangan tidak diketahui"}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                          {reservation.room?.room_code || "-"}{" "}
                          {"\u00B7"}{" "}
                          {reservation.room?.building || "-"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-4 py-2 text-sm font-semibold ${statusStyle(
                          reservation.status
                        )}`}
                      >
                        {statusLabel(reservation.status)}
                      </span>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">
                          Tanggal Reservasi
                        </p>

                        <p className="mt-2 font-semibold text-slate-900">
                          {formatDate(reservation.reservation_date)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">
                          Waktu
                        </p>

                        <p className="mt-2 font-semibold text-slate-900">
                          {reservation.start_time} -{" "}
                          {reservation.end_time}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">
                          Jumlah Peserta
                        </p>

                        <p className="mt-2 font-semibold text-slate-900">
                          {reservation.participant_count} orang
                        </p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <p className="text-sm font-medium text-slate-500">
                        Tujuan Reservasi
                      </p>

                      <p className="mt-2 leading-relaxed text-slate-700">
                        {reservation.purpose}
                      </p>
                    </div>

                    {reservation.admin_notes && (
                      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <p className="text-sm font-medium text-amber-800">
                          Catatan Admin
                        </p>

                        <p className="mt-2 text-sm text-amber-700">
                          {reservation.admin_notes}
                        </p>
                      </div>
                    )}

                    {(reservation.status === "pending" ||
                      reservation.status === "approved") && (
                      <div className="mt-6 border-t border-slate-200 pt-5">
                        {hasReservationStarted(reservation) ? (
                          <div>
                            <button
                              type="button"
                              disabled
                              title="Waktu pembatalan telah berakhir"
                              className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-400"
                            >
                              Waktu Pembatalan Berakhir
                            </button>

                            <p className="mt-2 text-xs text-slate-500">
                              Reservasi tidak dapat dibatalkan karena waktu
                              mulai reservasi sudah lewat.
                            </p>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleCancel(reservation.id)}
                            disabled={cancelLoading === reservation.id}
                            className="rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancelLoading === reservation.id
                              ? "Membatalkan..."
                              : "Batalkan Reservasi"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
