import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Math-Mixer Pro",
  description: "AI 창의·융합 수학 문제 생성 플랫폼",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
