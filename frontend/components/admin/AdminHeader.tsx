
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, House } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/services/api";

export default function AdminHeader() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const { logout } = useAuth();

  const [pendingCount, setPendingCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);

  useEffect(() => {
    const fetchPendingNotifications = async () => {
      try {
        const response = await api.get("/admin/reservations", {
          params: {
            per_page: 1,
          },
        });

        setPendingCount(response.data.summary.pending);
      } catch (error) {
        console.error("Gagal mengambil notifikasi:", error);
      }
    };

    fetchPendingNotifications();

    const interval = setInterval(fetchPendingNotifications, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
      router.replace("/login");
    } finally {
      router.refresh();
    }
  };

  const handleGoHome = () => {
    router.push("/");
  };

  const actionButtonClass =
    "inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[#A3E635] px-3 py-2.5 text-sm font-semibold text-[#1E293B] shadow-sm transition hover:bg-[#95D52C] md:flex-none md:px-4";

  return (
    <header className="relative z-30 flex flex-col gap-3 border-b border-slate-100 bg-white px-4 py-4 sm:px-5 md:min-h-24 md:flex-row md:items-center md:justify-between md:gap-4 md:px-8">
      {/* Baris Judul dan Notifikasi */}
      <div className="flex min-w-0 items-center justify-between gap-3 md:block">
        <div className="min-w-0">
          <p className="text-xs text-slate-500 sm:text-sm">
            Panel Administrasi
          </p>
          <h2 className="truncate text-lg font-bold text-slate-900 sm:text-xl md:text-2xl">
            Dashboard Admin
          </h2>
        </div>

        {/* Notifikasi */}
        <div className="relative shrink-0 md:absolute md:right-[22rem]">
          <button
            type="button"
            aria-label="Notifikasi"
            aria-expanded={notificationOpen}
            onClick={() => setNotificationOpen(!notificationOpen)}
            className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-violet-50 hover:text-[#6D28D9]"
          >
            <Bell size={22} />

            {pendingCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {pendingCount > 99 ? "99+" : pendingCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xl">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-800">
                  Notifikasi
                </p>
                <p className="text-xs text-slate-500">
                  {pendingCount} permohonan menunggu persetujuan
                </p>
              </div>

              <div className="px-4 py-4">
                {pendingCount > 0 ? (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600">
                      Terdapat {pendingCount} permohonan reservasi
                      yang perlu ditinjau.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setNotificationOpen(false);
                        router.push("/admin/reservations");
                      }}
                      className="w-full rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5B21B6]"
                    >
                      Lihat Permohonan
                    </button>
                  </div>
                ) : (
                  <p className="py-2 text-center text-sm text-slate-500">
                    Tidak ada permohonan yang menunggu.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tombol Aksi */}
      <div className="flex w-full items-center gap-2 md:w-auto md:gap-3">
        <button
          type="button"
          onClick={handleGoHome}
          className={actionButtonClass}
        >
          <House size={18} className="shrink-0" />
          <span>Beranda</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className={`${actionButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <LogOut size={18} className="shrink-0" />
          <span className="truncate">
            {loggingOut ? "Keluar..." : "Keluar"}
          </span>
        </button>
      </div>
    </header>
  );
}
