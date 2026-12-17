"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogIn, LogOut, Store, Menu, X, UserRound } from "lucide-react";
import { useState } from "react";
import { logout } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/auth-rules";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/suppliers", label: "Cari Supplier" },
  { href: "/compare", label: "Bandingkan" },
  { href: "/permintaan", label: "Permintaan" },
];

const ADMIN_LINK = { href: "/admin", label: "Admin" };

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

// user diisi oleh layout (server) dari cookie sesi; null = tamu.
export default function Header({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const links = user?.role === "ADMIN" ? [...NAV_LINKS, ADMIN_LINK] : NAV_LINKS;

  const handleLogout = async () => {
    setLeaving(true);
    await logout();
    setMobileOpen(false);
    setLeaving(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 rounded-md">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <Store className="h-4 w-4 text-on-primary" aria-hidden="true" />
            </span>
            <span className="text-[17px] font-bold tracking-tight text-ink">SupplierHub</span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Navigasi utama" className="hidden h-full items-stretch gap-8 md:ml-6 md:flex">
            {links.map(({ href, label }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center text-sm font-medium transition-colors duration-150",
                    "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors",
                    active
                      ? "text-ink after:bg-primary"
                      : "text-ink-muted after:bg-transparent hover:text-ink"
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Akun */}
          <div className="ml-auto hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <div className="flex items-center gap-2 text-right">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="leading-tight">
                    <span className="block max-w-40 truncate text-sm font-semibold text-ink">{user.name}</span>
                    <span className="block text-xs text-ink-subtle">{ROLE_LABEL[user.role]}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={leaving}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong px-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/daftar"
                  className="inline-flex h-10 items-center rounded-lg px-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
                >
                  Daftar
                </Link>
                <Link
                  href="/masuk"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Masuk
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="menu-mobile"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav id="menu-mobile" aria-label="Navigasi utama" className="border-t border-line bg-surface px-4 pb-4 pt-2 md:hidden">
          {links.map(({ href, label }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors",
                  active ? "bg-surface-muted text-ink" : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                )}
              >
                {label}
              </Link>
            );
          })}
          {user ? (
            <div className="mt-2 border-t border-line pt-3">
              <p className="px-3 text-sm font-semibold text-ink">{user.name}</p>
              <p className="px-3 text-xs text-ink-subtle">{ROLE_LABEL[user.role]} · {user.email}</p>
              <button
                type="button"
                onClick={handleLogout}
                disabled={leaving}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line-strong text-sm font-semibold text-ink disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Keluar
              </button>
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                href="/daftar"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center justify-center rounded-lg border border-line-strong text-sm font-semibold text-ink"
              >
                Daftar
              </Link>
              <Link
                href="/masuk"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-on-primary"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Masuk
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
