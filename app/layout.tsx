import type { Metadata, Viewport } from "next";
import { Gabarito, Geist, Geist_Mono } from "next/font/google";

import { getSgdClockBootScript } from "@/utils/sgd-phase";

import "./globals.css";

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Isla Solar",
  description: "Reloj solar interactivo con tema dinámico de 4 fases del día.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfd" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1012" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-CO"
      className={`${gabarito.variable} ${geistSans.variable} ${geistMono.variable} h-full font-sans antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: getSgdClockBootScript() }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-gray-1 text-gray-12">
        {children}
      </body>
    </html>
  );
}
