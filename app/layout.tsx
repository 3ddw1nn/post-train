import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import "./globals.css";

const font = Host_Grotesk({ subsets: ["latin"], variable: "--font-body" });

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
    <html lang="en" className={`${font.variable}`}>
      <body>{children}</body>
    </html>
  );
}
