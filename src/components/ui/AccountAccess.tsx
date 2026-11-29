"use client";

import { useState } from "react";
import { useProgress } from "@/components/providers/ProgressProvider";

export function AccountAccess() {
  const {
    account,
    accountReady,
    accountEnabled,
    loginWithUsername,
    registerWithUsername,
    logoutAccount,
  } = useProgress();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const result = mode === "register"
      ? await registerWithUsername(username)
      : await loginWithUsername(username);
    setBusy(false);
    setMessage(result.message);
  };

  const handleLogout = async () => {
    setBusy(true);
    await logoutAccount();
    setBusy(false);
    setMessage("Đã đăng xuất. Tiến độ tài khoản vẫn được giữ trên máy chủ.");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMessage("");
          setOpen(true);
        }}
        disabled={!accountReady}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--fg-muted)] transition hover:border-[var(--jade)] hover:text-[var(--fg)] disabled:opacity-60"
        aria-label={account ? `Tài khoản ${account.username}` : "Đăng nhập hoặc tạo tài khoản"}
      >
        <span aria-hidden="true">👤</span>
        <span className="hidden sm:inline">
          {account ? account.username : accountReady ? "Tài khoản" : "Đang tải..."}
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-dialog-title"
            className="surface-card w-full max-w-md rounded-2xl p-6 shadow-xl animate-fade-up"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="account-dialog-title" className="text-lg font-semibold">
                  {account ? "Tài khoản học tập" : "Tài khoản Hán Ngữ Lab"}
                </h2>
                <p className="mt-1 text-xs text-[var(--fg-muted)]">
                  Lưu tiến độ để tiếp tục học trên thiết bị khác.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-[var(--fg-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--fg)]"
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed text-[var(--fg)]">
              <strong>Không có mật khẩu.</strong> Bất kỳ ai biết tên đăng nhập đều có thể vào và xem hoặc sửa tiến độ của tên đó. Không dùng tên chứa thông tin riêng tư và không ghi thông tin cá nhân trong sổ tay.
            </div>

            {!accountEnabled && (
              <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-muted)] px-3.5 py-3 text-xs text-[var(--fg-muted)]">
                Dịch vụ tài khoản chưa kết nối hoặc đang tạm thời không phản hồi. Tiến độ cục bộ trên thiết bị vẫn được giữ.
              </p>
            )}

            {account ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-muted)] px-4 py-3">
                  <span className="block text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">Đang đăng nhập</span>
                  <strong className="mt-1 block text-sm">{account.username}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={busy}
                  className="w-full rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium transition hover:border-[var(--vermilion)] disabled:opacity-60"
                >
                  {busy ? "Đang đăng xuất..." : "Đăng xuất"}
                </button>
              </div>
            ) : (
              <>
                <div className="mt-5 grid grid-cols-2 rounded-xl bg-[var(--bg-muted)] p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => { setMode("login"); setMessage(""); }}
                    className={`rounded-lg px-3 py-2 transition ${mode === "login" ? "bg-[var(--bg-elevated)] font-semibold shadow-sm" : "text-[var(--fg-muted)]"}`}
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode("register"); setMessage(""); }}
                    className={`rounded-lg px-3 py-2 transition ${mode === "register" ? "bg-[var(--bg-elevated)] font-semibold shadow-sm" : "text-[var(--fg-muted)]"}`}
                  >
                    Tạo tài khoản
                  </button>
                </div>

                <form onSubmit={submit} className="mt-4 space-y-3">
                  <label htmlFor="account-username" className="block text-xs font-medium">
                    Tên đăng nhập
                  </label>
                  <input
                    id="account-username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    minLength={2}
                    maxLength={32}
                    required
                    disabled={!accountEnabled || busy}
                    placeholder="Ví dụ: Minh Phú"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-3 text-sm outline-none focus:border-[var(--vermilion)] disabled:opacity-60"
                  />
                  <p className="text-[11px] text-[var(--fg-muted)]">
                    Từ 2–32 ký tự; tên không phân biệt chữ hoa và chữ thường.
                  </p>
                  <button
                    type="submit"
                    disabled={!accountEnabled || busy || !username.trim()}
                    className="w-full rounded-xl bg-[var(--vermilion)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy ? "Đang xử lý..." : mode === "register" ? "Tạo tài khoản" : "Vào tài khoản"}
                  </button>
                </form>
              </>
            )}

            {message && (
              <p role="status" className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-muted)] px-3.5 py-3 text-xs text-[var(--fg)]">
                {message}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
