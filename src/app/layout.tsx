import type { Metadata } from "next";
import { Geist_Mono, JetBrains_Mono, Jua } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  variable: "--font-sans",
  weight: "45 920",
  display: "swap",
});

const suit = localFont({
  src: [
    { path: "./fonts/SUIT-Regular.woff2", weight: "400" },
    { path: "./fonts/SUIT-SemiBold.woff2", weight: "600" },
    { path: "./fonts/SUIT-Bold.woff2", weight: "700" },
    { path: "./fonts/SUIT-ExtraBold.woff2", weight: "800" },
  ],
  variable: "--font-suit-face",
  display: "swap",
});

const jua = Jua({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jua-face",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-jetbrains-face",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DoHyuk's Portfolio",
  description: "웹 개발자 김도혁의 포트폴리오",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fontVariables = [pretendard, suit, jua, jetbrainsMono, geistMono]
    .map((font) => font.variable)
    .join(" ");

  return (
    <html lang="ko" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full bg-paper">{children}</body>
    </html>
  );
}
