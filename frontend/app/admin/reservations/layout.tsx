
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Data Reservasi",
};

export default function ReservationsLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
