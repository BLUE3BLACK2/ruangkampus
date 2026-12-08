
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Data Fasilitas",
};

export default function FacilitiesLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
