import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-google-sans",
});

export const metadata: Metadata = {
  title: "Debate Me — AI Debate Partner",
  description: "Practice your argumentation skills against an AI debate opponent.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`h-screen w-screen overflow-hidden ${inter.variable}`}>
        {children}
      </body>
    </html>
  );
}
