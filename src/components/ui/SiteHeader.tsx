"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useProgress } from "@/components/providers/ProgressProvider";
import { ThemeToggle } from "./ThemeToggle";
import { AccountAccess } from "./AccountAccess";

export function SiteHeader() {
  const pathname = usePathname();
  const {
    progress,
    syncStatus,
    account,
    dueWordIds,
    customApiKey,
    setCustomApiKey,
    exportBackupJson,
    importBackupJson,
  } = useProgress();

  const [modalOpen, setModalOpen] = useState(false);
  const [keyDraft, setKeyDraft] = useState(customApiKey);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openModal = () => {
    setKeyDraft(customApiKey);
    setStatusMessage(null);
    setModalOpen(true);
  };

  const handleSaveSettings = () => {
    setCustomApiKey(keyDraft);
    setStatusMessage("Đã lưu khóa Gemini API cục bộ trên trình duyệt của bạn.");
  };

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `han-ngu-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage("Đã tải tệp sao lưu tiến độ (.json) về máy.");
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importBackupJson(String(reader.result ?? ""));
      setStatusMessage(result.message);
    };
    reader.readAsText(file);
  };

  const navItems = [
    { href: "/", label: "Lộ trình HSK 1–6" },
    { href: "/speaking", label: "Luyện nói AI" },
    { href: "/mock-exam", label: "Thi thử HSK" },
    {
      href: "/review",
      label: "Ôn tập SRS",
      badge: dueWordIds.length > 0 ? dueWordIds.length : undefined,
    },
    {
      href: "/notebook",
      label: "Sổ tay",
      badge:
        progress.bookmarkedWordIds.length > 0
          ? progress.bookmarkedWordIds.length
          : undefined,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="group flex items-center gap-2.5">
              <span className="font-hanzi flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--vermilion)] text-lg font-bold text-white shadow-sm transition group-hover:scale-105">
                汉
              </span>
              <div className="leading-tight">
                <span className="block text-sm font-semibold tracking-tight">
                  Hán Ngữ Lab
                </span>
                <span className="block text-[11px] text-[var(--fg-muted)]">
                  HSK 1 → HSK 6
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/" || pathname.startsWith("/hsk")
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition ${
                      active
                        ? "bg-[var(--bg-muted)] font-medium text-[var(--fg)]"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="rounded-full bg-[var(--vermilion)] px-1.5 py-0.2 text-[11px] font-semibold text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <AccountAccess />
            {/* Persistent Data Sync Indicator */}
            <span
              title={account ? "Tiến độ đang đồng bộ với tài khoản" : "Tiến độ được lưu trên thiết bị này"}
              className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--fg-muted)] lg:inline-flex"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  syncStatus === "saving"
                    ? "bg-amber-500 animate-pulse"
                    : syncStatus === "saved"
                      ? "bg-emerald-500"
                      : "bg-sky-500"
                }`}
              />
              {syncStatus === "saving"
                ? "Đang đồng bộ..."
                : syncStatus === "local-only"
                  ? "Chỉ lưu trên máy"
                  : account
                    ? "Đã đồng bộ"
                    : "Đã lưu trên máy"}
            </span>

            {/* Daily Streak Pill */}
            <Link
              href="/notebook"
              title={`Chuỗi ngày học liên tiếp: ${progress.streak.current} ngày (Kỷ lục: ${progress.streak.longest} ngày)`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-semibold transition hover:border-[var(--vermilion)]"
            >
              <span className="text-sm" aria-hidden="true">
                🔥
              </span>
              <span>{progress.streak.current} ngày</span>
            </Link>

            {/* Durable Backup & Advanced Settings Button */}
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--fg-muted)] transition hover:border-[var(--vermilion)] hover:text-[var(--fg)]"
            >
              <span>💾 Sao lưu</span>
            </button>

            <ThemeToggle />
          </div>
        </div>

        {/* Mobile quick nav */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-[var(--border)] px-4 py-1.5 whitespace-nowrap md:hidden">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/hsk")
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs ${
                  active
                    ? "bg-[var(--bg-muted)] font-medium text-[var(--fg)]"
                    : "text-[var(--fg-muted)]"
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-[var(--vermilion)] px-1.5 text-[10px] text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Durable Backup & Optional Advanced Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="surface-card w-full max-w-lg rounded-2xl p-6 shadow-xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">
                  Sao lưu Tiến độ Học tập
                </h2>
                <p className="mt-1 text-xs text-[var(--fg-muted)]">
                  {account
                    ? `Tiến độ, lịch sử thi và sổ tay đang đồng bộ với tài khoản ${account.username}. Tệp sao lưu giúp anh giữ thêm một bản riêng.`
                    : "Tiến độ học, lịch sử thi thử HSK, chuỗi Streak và sổ tay được lưu trên trình duyệt này. Tạo tài khoản để tiếp tục học trên thiết bị khác."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[var(--fg-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--fg)]"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-300">
                <strong>✦ Một số công cụ học dùng được ngay.</strong> Chấm phát âm từ bản thu cần kết nối Gemini; nếu chưa có khóa, hệ thống sẽ không cho điểm để tránh đánh giá sai. Khóa cá nhân được lưu riêng trên trình duyệt này.
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                  Sao lưu & Khôi phục tệp JSON cá nhân
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-medium transition hover:border-[var(--jade)]"
                  >
                    ⬇ Xuất tệp sao lưu (.json)
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-medium transition hover:border-[var(--vermilion)]"
                  >
                    ⬆ Nhập tệp khôi phục (.json)
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleUploadFile}
                    className="hidden"
                  />
                </div>
              </div>

              <details className="group border-t border-[var(--border)] pt-3">
                <summary className="cursor-pointer list-none flex items-center justify-between text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]">
                  <span>Nâng cao: Khóa Gemini riêng (không bắt buộc)</span>
                  <span className="transition group-open:rotate-180">▾</span>
                </summary>
                <div className="mt-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={keyDraft}
                      onChange={(e) => setKeyDraft(e.target.value)}
                      placeholder="AIzaSy... (khóa Gemini cá nhân, nếu có)"
                      className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-[var(--vermilion)]"
                    />
                    <button
                      type="button"
                      onClick={handleSaveSettings}
                      className="rounded-xl bg-[var(--vermilion)] px-4 py-2 text-sm font-medium text-white transition hover:opacity-95"
                    >
                      Lưu
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--fg-muted)]">
                    Chỉ dành cho người dùng muốn kết nối hạn mức khóa Gemini cá nhân riêng trên trình duyệt.
                  </p>
                </div>
              </details>

              {statusMessage && (
                <div className="rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {statusMessage}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
