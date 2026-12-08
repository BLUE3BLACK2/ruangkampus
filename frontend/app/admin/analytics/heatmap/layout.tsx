
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Heatmap Reservasi",
};

export default function HeatmapLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
