
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Manajemen Ruangan",
};

export default function RoomsLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
