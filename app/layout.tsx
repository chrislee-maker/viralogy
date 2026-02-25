import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Viralogy — Instagram Reels Hook Generator",
  description:
    "Stop guessing. Generate hooks that work in your niche — powered by real transcripts from viral reels.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
