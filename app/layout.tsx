import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: '인천대학교 2026-1학기 교과목 대시보드',
  description: '인천대학교 2026학년도 1학기 전체 교과목 현황을 한눈에 확인할 수 있는 인터랙티브 대시보드',
  keywords: ['인천대학교', 'INU', '교과목', '대시보드', '강의 현황'],
  openGraph: {
    title: '인천대학교 2026-1학기 교과목 대시보드',
    description: '인천대학교 강의 현황 분석 대시보드',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className="h-full antialiased"
    >
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin=""
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css"
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
