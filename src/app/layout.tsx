export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import BackgroundGradient from "@/components/BackgroundGradient";
import Navbar from "@/components/Navbar";
import { getStoreSettings } from "@/server/actions";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Tulsa",
  description: "Modern e-commerce experience",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const storeSettings = await getStoreSettings();
  const primaryColor = storeSettings.primaryColor || "#EC4899";

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        style={
          {
            "--primary": primaryColor,
            "--primary-50": "#fdf2f8",
            "--primary-100": "#fce7f3",
            "--primary-200": "#fbcfe8",
            "--primary-300": "#f9a8d4",
            "--primary-400": "#f472b6",
            "--primary-500": primaryColor,
            "--primary-600": "#db2777",
            "--primary-700": "#be185d",
            "--primary-800": "#9d174d",
            "--primary-900": "#831843",
          } as React.CSSProperties
        }
      >
        <BackgroundGradient />
        <Navbar primaryColor={primaryColor} />
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
