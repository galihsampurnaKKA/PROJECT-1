import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BOASH AI LEARNING",
  description: "Belajar Lebih Cerdas Bersama Guru AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-[#F4F6FB] text-slate-900">{children}</body>
    </html>
  );
}
