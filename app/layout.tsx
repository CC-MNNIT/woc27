import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, IM_Fell_English } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-cormorant" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const display = IM_Fell_English({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fell" });

export const metadata: Metadata = {
  title: "Weekend of Code 10.0 | The Wizarding Edition",
  description:
    "A new chapter of Weekend of Code by Computer Coding Club, MNNIT Allahabad. Enter the arena, build boldly, and make a little magic.",
  keywords: [
    "Weekend of Code",
    "WOC",
    "MNNIT",
    "hackathon",
    "coding",
    "Computer Coding Club",
  ],
  openGraph: {
    title: "Weekend of Code 10.0",
    description: "The Wizarding Edition — your next chapter begins here.",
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
