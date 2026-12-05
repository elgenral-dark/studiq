import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "StudyMate AI", description: "مخطط مذاكرة شخصي بالذكاء الاصطناعي" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap" /></head>
      <body>{children}</body>
    </html>
  );
}
