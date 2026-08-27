import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Providers from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "প্রবাসী সেবা - Probashi Sheba | Global Workforce Management Platform",
  description: "Connect with verified overseas employers, get skill-validated training, and manage your entire migration journey — all in one platform.",
  keywords: ["migrant jobs", "overseas employment", "workforce management", "recruitment", "visa processing", "training"],
  authors: [{ name: "Probashi Sheba Platform" }],
  openGraph: {
    title: "প্রবাসী সেবা - Probashi Sheba | Global Workforce Management Platform",
    description: "Your gateway to global employment opportunities",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
