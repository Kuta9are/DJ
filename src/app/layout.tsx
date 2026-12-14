import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Горизонт Трэвел — Туристическая компания и журнал о путешествиях",
    template: "%s | Горизонт Трэвел",
  },
  description:
    "Авторские туры, экспедиции по России и миру, актуальные новости туризма, полезные гиды и сообщество путешественников от компании «Горизонт Трэвел».",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  const navUser = user
    ? {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        isStaff: user.isStaff,
        isSuperuser: user.isSuperuser,
        avatarColor: user.avatarColor,
      }
    : null;

  return (
    <html lang="ru" className={`${inter.variable} ${playfair.variable}`}>
      <body className="flex min-h-screen flex-col bg-canvas text-ink antialiased">
        <Navbar user={navUser} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
