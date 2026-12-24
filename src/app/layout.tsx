import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Mona_Sans } from "next/font/google";
import { getProfile } from "@/lib/data";
import "./globals.css";

const sans = Mona_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-serif", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return {
    title: { default: `${profile.name}, portfolio`, template: `%s, ${profile.name}` },
    description: profile.headline,
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
