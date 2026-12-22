import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  metadataBase: new URL("https://kbrandglobal.com"),
  title: "K-BRAND GLOBAL",
  description: "K-Beauty and K-Food, up close. We pick. You vote.",
  openGraph: { title: "K-BRAND GLOBAL", description: "K-Beauty and K-Food, up close. We pick. You vote.", url: "/", siteName: "K-BRAND GLOBAL" },
};

export const viewport: Viewport = { themeColor: "#2246E5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
