import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title:
    "LD International Pvt. Ltd. | LD Coffee Works — Specialty Coffee Beans & Commercial Machines Nepal",
  description:
    "Commercial and retail supplier of Golden Yak 100% Arabica coffee bean packets and precision commercial coffee machines in Nepal. Direct wholesale & support.",
  icons: {
    icon: "/media/favicon.png",
    apple: "/media/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#593A29",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(!localStorage.getItem("ldcw_intro_seen_v1")){document.documentElement.dataset.ldIntro="1";localStorage.setItem("ldcw_intro_seen_v1","1");}}catch(e){}',
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--theme-bg-canvas)] text-[var(--theme-ink)] antialiased selection:bg-[var(--theme-accent)] selection:text-[var(--theme-ink-on-accent)]">
        {children}
      </body>
    </html>
  );
}
