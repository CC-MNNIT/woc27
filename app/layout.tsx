import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, IM_Fell_English } from "next/font/google";
import "./globals.css";
import { meta } from "@/data/site";

const serif = Cormorant_Garamond({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-cormorant" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const display = IM_Fell_English({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fell" });

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  keywords: meta.keywords,
  openGraph: {
    title: meta.ogTitle,
    description: meta.ogDescription,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
