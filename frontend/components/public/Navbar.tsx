
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navClass = (href: string) =>
    `rounded-full px-5 py-2 text-sm font-medium transition ${
      isActive(href)
        ? "bg-[#A3E635] text-black"
        : "text-white/90 hover:text-[#A3E635]"
    }`;

  const mobileNavClass = (href: string) =>
    `block rounded-xl px-4 py-3 text-sm font-medium transition ${
      isActive(href)
        ? "bg-[#A3E635] text-[#1E293B]"
        : "text-white/90 hover:bg-white/10 hover:text-white"
    }`;

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const logoutButtonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#A3E635] px-5 py-3 text-sm font-semibold text-[#1E293B] shadow-sm transition hover:bg-[#95D52C]";

  return (
    <nav className="sticky top-0 z-50 bg-transparent px-4 pt-4">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between rounded-full bg-[#6D28D9] px-6 py-3 shadow-lg lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-1"
        >
          <Image
            src="/ruangkuliah-mascot.png"
            alt="Maskot RuangKuliah"
            width={72}
            height={72}
            priority
            className="h-16 w-16 object-contain"
          />

          <span className="text-lg font-bold tracking-tight text-white">
            Ruang<span className="text-[#A3E635]">Kuliah</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 p-1.5 md:flex">
          <Link href="/" className={navClass("/")}>
            Beranda
          </Link>

          <Link href="/rooms" className={navClass("/rooms")}>
            Ruangan
          </Link>

          {user?.role === "admin" && (
            <Link href="/admin" className={navClass("/admin")}>
              Dashboard Admin
            </Link>
          )}

          {user && user.role !== "admin" && (
            <Link href="/reservations" className={navClass("/reservations")}>
              Reservasi
            </Link>
          )}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <div className="h-9 w-20 animate-pulse rounded-lg bg-white/20" />
          ) : user ? (
            <>
              <span className="text-sm font-medium text-white">
                {user.name}
              </span>

              <button
                onClick={handleLogout}
                className={logoutButtonClass}
              >
                <LogOut size={18} />
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:text-[#A3E635]"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-[#A3E635] px-4 py-2 text-sm font-medium text-[#1E293B] shadow-sm transition hover:bg-[#95D52C]"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/30 text-white transition hover:bg-white/10 md:hidden"
          aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <path d="m18 6-12 12" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="mt-3 rounded-3xl border border-white/10 bg-[#6D28D9] px-6 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className={mobileNavClass("/")}
            >
              Beranda
            </Link>

            <Link
              href="/rooms"
              onClick={closeMobileMenu}
              className={mobileNavClass("/rooms")}
            >
              Ruangan
            </Link>

            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={closeMobileMenu}
                className={mobileNavClass("/admin")}
              >
              Dashboard Admin
              </Link>
            )}

            {user && user.role !== "admin" && (
              <Link
                href="/reservations"
                onClick={closeMobileMenu}
                className={mobileNavClass("/reservations")}
              >
                Reservasi
              </Link>
            )}
          </div>

          <div className="mt-4 border-t border-white/20 pt-4">
            {loading ? (
              <div className="h-9 animate-pulse rounded-lg bg-white/20" />
            ) : user ? (
              <div className="flex flex-col gap-3">
                <span className="text-sm font-medium text-white">
                  {user.name}
                </span>

                <button
                  onClick={handleLogout}
                  className={`w-full ${logoutButtonClass}`}
                >
                  <LogOut size={18} />
                  Keluar
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="flex-1 rounded-xl border border-white/30 px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMobileMenu}
                  className="flex-1 rounded-xl bg-[#A3E635] px-4 py-3 text-center text-sm font-medium text-[#1E293B] transition hover:bg-[#95D52C]"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
