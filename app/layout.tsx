import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, IM_Fell_English } from "next/font/google";
import "./globals.css";
import Gramophone from "@/components/Gramophone";
import Menu from "@/components/Menu";
import Trail from "@/components/Trail";
import Wand from "@/components/Wand";
import { menu, meta } from "@/content/site";
import { DEFAULT_SCHEDULE } from "@/lib/teams/dates";
import { fillDates } from "@/lib/teams/words";

const plain = Alegreya_Sans({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-alegreya" });
const story = IM_Fell_English({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fell" });

export const metadata: Metadata = {
  metadataBase: new URL(meta.url), // link previews need full addresses
  title: meta.title,
  description: fillDates(meta.description, DEFAULT_SCHEDULE), // the home page puts in the dates from /organisers
  keywords: meta.keywords,
  openGraph: {
    title: meta.ogTitle,
    description: fillDates(meta.ogDescription, DEFAULT_SCHEDULE),
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1d2746" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The home page marks <html> before its first paint when the letter should show.
    <html lang="en" data-scroll-behavior="smooth" className={`${plain.variable} ${story.variable}`} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#content">
          {menu.skipToContent}
        </a>
        <Trail />
        <Menu />
        <main id="content">{children}</main>
        <Gramophone />
        <Wand />
      </body>
    </html>
  );
}
