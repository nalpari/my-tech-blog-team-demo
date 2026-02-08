import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "DevBlog - Developer Blog Platform",
    template: "%s | DevBlog",
  },
  description:
    "A modern developer blog platform built with Next.js and Spring Boot",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "DevBlog",
    title: "DevBlog - Developer Blog Platform",
    description:
      "A modern developer blog platform built with Next.js and Spring Boot",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevBlog - Developer Blog Platform",
    description:
      "A modern developer blog platform built with Next.js and Spring Boot",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} bg-slate-900 text-slate-100 antialiased`}
      >
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
