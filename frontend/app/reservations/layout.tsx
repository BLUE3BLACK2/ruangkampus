
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reservasi Saya",
  description:
    "Lihat status dan informasi reservasi ruangan kampus Anda melalui RuangKuliah.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ReservationsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
