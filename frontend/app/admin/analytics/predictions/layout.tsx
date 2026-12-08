
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Prediksi Reservasi",
};

export default function PredictionsLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
