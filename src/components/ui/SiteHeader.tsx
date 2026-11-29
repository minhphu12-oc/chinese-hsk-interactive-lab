"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "@/components/providers/ProgressProvider";
import { ThemeToggle } from "./ThemeToggle";
import { AccountAccess } from "./AccountAccess";

export function SiteHeader() {
  const pathname = usePathname();
  const { progress, syncStatus, account, dueWordIds } = useProgress();

  const navItems = [
    { href: "/", label: "Lộ trình HSK 1–6" },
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
    </>
  );
}
