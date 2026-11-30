import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { InstallApp } from "@/components/install-app";
import { GetHelp } from "@/components/get-help";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "CMBSuccess Boards",
  description: "Team content library for scripts, posts, and talking points.",
  applicationName: "CMBSuccess Boards",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "CMB Boards",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#4b2a7b",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <GetHelp />
        <InstallApp />
      </body>
    </html>
  );
}
