'use client'

import { Geist, Geist_Mono } from "next/font/google";
import { PermissionsProvider } from '@/lib/hooks/use-permissions';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <PermissionsProvider>
          {children}
        </PermissionsProvider>
      </body>
    </html>
  );
}
