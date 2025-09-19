import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DegenGPT - AI Trading on Base",
  description: "Automate your degen trades with AI-powered signals on Base blockchain. Create strategies, get real-time signals, and execute trades directly from Farcaster.",
  keywords: ["trading", "AI", "Base", "blockchain", "Farcaster", "degen", "crypto", "signals"],
  authors: [{ name: "DegenGPT Team" }],
  creator: "DegenGPT",
  publisher: "DegenGPT",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "DegenGPT - AI Trading on Base",
    description: "Automate your degen trades with AI-powered signals on Base blockchain",
    url: '/',
    siteName: 'DegenGPT',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'DegenGPT - AI Trading on Base',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "DegenGPT - AI Trading on Base",
    description: "Automate your degen trades with AI-powered signals on Base blockchain",
    images: ['/og-image.png'],
    creator: '@degenGPT',
  },
  robots: {
    index: true,
    follow: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: false,
      noimageindex: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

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
        {children}
      </body>
    </html>
  );
}
