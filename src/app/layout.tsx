import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KARAKA KARAOKÊ",
  description: "O palco é seu! Karaokê colaborativo em tempo real.",
  applicationName: "KARAKA KARAOKÊ",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
