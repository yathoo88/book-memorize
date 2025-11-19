import type { Metadata } from "next";
import "./globals.css";
import { AuthSessionProvider } from "@/components/session-provider";

export const metadata: Metadata = {
  title: "독서 기록 서비스",
  description: "네이버 도서 검색 API를 활용한 개인 독서 기록 관리 서비스",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="bg-dark text-light">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
