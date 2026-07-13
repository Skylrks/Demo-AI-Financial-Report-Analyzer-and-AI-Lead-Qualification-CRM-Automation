import type { Metadata } from "next";
import { Cormorant_Garamond, Lato } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const lato = Lato({
  variable: "--font-body",
  weight: ["300", "400", "700"],
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sopan Print — Cetak Undangan Pernikahan Istimewa",
  description:
    "Cetak undangan pernikahan premium dengan kualitas terbaik, dikirim ke seluruh Indonesia. Sopan Print — Cetak Kenangan, Kirim Kebahagiaan.",
  keywords: [
    "undangan pernikahan",
    "cetak undangan",
    "undangan murah",
    "wedding invitation",
    "Sopan Print",
    "Bulukumba",
  ],
  authors: [{ name: "Sopan Print" }],
  openGraph: {
    title: "Sopan Print — Cetak Undangan Pernikahan Istimewa",
    description:
      "Cetak undangan pernikahan premium, dikirim ke seluruh Indonesia.",
    siteName: "Sopan Print",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${lato.variable} ${cormorant.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <SonnerToaster position="top-center" richColors />
      </body>
    </html>
  );
}
