import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next, Big_Shoulders_Stencil } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const stamp = Big_Shoulders_Stencil({ subsets: ["latin"], display: "swap", axes: ["opsz"], variable: "--font-big-shoulders-stencil" });
const body = Atkinson_Hyperlegible_Next({ subsets: ["latin"], display: "swap", variable: "--font-atkinson-next" });
const mono = Atkinson_Hyperlegible_Mono({ subsets: ["latin"], display: "swap", variable: "--font-atkinson-mono" });

export const metadata: Metadata = {
  title: { default: "Pestle: know what you spray before you pay", template: "%s | Pestle" },
  description:
    "Photograph a pesticide label. Pestle checks every active ingredient against Nigeria's bans and the world's hazard lists, and shows you where each answer comes from.",
  applicationName: "Pestle",
};

export const viewport: Viewport = { themeColor: "#F4EFE4", width: "device-width", initialScale: 1, viewportFit: "cover" };

/**
 * Wraps every route with the fonts and the page language.
 * @param props The page content.
 * @returns The document.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={`${stamp.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
