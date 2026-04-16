import type { Metadata } from "next";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "WriteBand | IELTS Writing Checker",
  description:
    "Paste your IELTS essay and get an instant estimated band score, feedback, and an improved version powered by OpenAI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${manrope.variable} ${plexMono.variable} min-h-screen bg-white font-sans text-slate-950 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
