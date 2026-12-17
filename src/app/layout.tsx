import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { ROOT_METADATA } from "@/lib/metadata";
import { getCurrentUser } from "@/server/session";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = ROOT_METADATA;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Baca sesi dari cookie supaya header menampilkan tombol Masuk atau nama akun yang sedang login.
  // Jika database sedang bermasalah, halaman publik tetap tampil sebagai tamu.
  const user = await getCurrentUser().catch(() => null);

  return (
    <html lang="id" className={jakarta.variable}>
      <body className="min-h-screen flex flex-col bg-canvas text-ink">
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-primary"
        >
          Langsung ke konten
        </a>
        <Header user={user} />
        <main id="konten" className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
