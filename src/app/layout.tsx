import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Online Filo Yönetim",
  description: "Online Filo - Araç kiralama yönetim sistemi",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
