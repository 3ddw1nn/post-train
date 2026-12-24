import type { Metadata } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import "./globals.css";

const body = Funnel_Sans({ subsets: ["latin"], variable: "--font-body" });
const heading = Funnel_Display({ subsets: ["latin"], variable: "--font-heading" });

export const metadata: Metadata = {
  title: {
    default: "Post Train — film it once, post it everywhere",
    template: "%s · Post Train",
  },
  description:
    "Upload your content once and publish or schedule it across 11 social platforms. Flat pricing, unlimited posts, no per-channel fees.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body>{children}</body>
    </html>
  );
}
