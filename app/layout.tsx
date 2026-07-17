import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const imageUrl = new URL("/og.png", `${protocol}://${host}`);

  return {
    title: "태양·그림자 관계 기록국",
    description: "하루 기록 세 줄에서 함께 변한 관계를 찾아요.",
    applicationName: "태양·그림자 관계 기록국",
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: {
      title: "태양·그림자 관계 기록국",
      description: "하루 기록 세 줄에서 함께 변한 관계를 찾아요.",
      type: "website",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: "태양·그림자 관계 기록국 학습 앱" }],
    },
    twitter: { card: "summary_large_image", images: [imageUrl] },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
