import type { Metadata, Viewport } from "next";
import { Funnel_Display, Onest, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";

const funnel = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel", display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const description = "Settle the argument. Open a table, take a side, and let the pot decide. No call? Everyone gets their money back.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://fair-table.vercel.app"),
  title: { default: "Fair Table: put your money where your mouth is", template: "%s · Fair Table" },
  description,
  openGraph: { type: "website", siteName: "Fair Table", title: "Fair Table: put your money where your mouth is", description },
  twitter: { card: "summary_large_image", title: "Fair Table: put your money where your mouth is", description },
};

export const viewport: Viewport = {
  themeColor: "#fbf7f0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${funnel.variable} ${onest.variable} ${geistMono.variable}`}>
      <body className="relative min-h-dvh">
        <div className="relative z-10">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
