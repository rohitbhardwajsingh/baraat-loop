import { Cinzel, Outfit } from "next/font/google";
import "./globals.css";

const display = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const body = Outfit({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata = {
  title: "Baraat Loop — Indian Wedding Music",
  description: "Press play. Stop worrying about what to play next.",
  openGraph: {
    title: "Baraat Loop — Indian Wedding Music",
    description: "Press play. Stop worrying about what to play next.",
    siteName: "Baraat Loop",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Baraat Loop — Indian Wedding Music",
    description: "Press play. Stop worrying about what to play next.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
