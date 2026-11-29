import type { Metadata } from "next";
import "./globals.css";
import { ProgressProvider } from "@/components/providers/ProgressProvider";
import { SiteHeader } from "@/components/ui/SiteHeader";

export const metadata: Metadata = {
  title: "Hán Ngữ Lab — Tự Học Tiếng Trung Lộ Trình HSK 1 → HSK 6",
  description:
    "Nền tảng tự học tiếng Trung tối giản, tập trung cao độ: lộ trình đầy đủ HSK 1 đến HSK 6, Audio 2 tốc độ, luyện viết chữ Hán trên ô chữ Mễ, chấm phát âm & hỏi đáp AI, giữ chuỗi Streak và lưu tiến độ riêng trên trình duyệt.",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('hsk_lab_theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--vermilion-soft)] selection:text-[var(--vermilion)]">
        <ProgressProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-[var(--border)] py-8 text-center text-xs text-[var(--fg-muted)]">
              <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
                <p>
                  <strong className="text-[var(--fg)]">Hán Ngữ Lab</strong> · Lộ trình tự học HSK 1 → HSK 6 tích hợp Audio, Luyện nét chữ, SRS & Trợ lý AI
                </p>
                <p>Tiến độ được lưu riêng trong trình duyệt này</p>
              </div>
            </footer>
          </div>
        </ProgressProvider>
      </body>
    </html>
  );
}
