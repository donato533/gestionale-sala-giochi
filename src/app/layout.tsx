// src/app/layout.tsx

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Tombola",
  description: "Gestione Tombola Online",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // 👇 MODIFICA QUESTA RIGA DA "en" A "it"
    <html lang="it">
      <body className={inter.className}>{children}</body>
    </html>
  );
}