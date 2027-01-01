import type { Metadata } from "next";
import "./globals.css";
import { SocialAuthProvider } from "@/contexts/SocialAuthContext";

export const metadata: Metadata = {
  title: "Step Social (社会学習：地理・歴史)",
  description:
    "小学生〜中学3年生の日本地理・日本史をシーン＆因果ストーリー×まとめテストで楽しく定着！",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <SocialAuthProvider>{children}</SocialAuthProvider>
      </body>
    </html>
  );
}
