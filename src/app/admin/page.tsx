import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { ROLE_LABEL } from "@/lib/auth-rules";
import { QUOTE_STATUSES, STATUS_LABEL } from "@/lib/quote-status";
import { listUsers } from "@/server/auth-service";
import { countQuotesByStatus } from "@/server/quote-service";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Panel Admin", robots: { index: false } };

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export default async function AdminPage() {
  await connection();
  const user = await requireUser("/admin");

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">Halaman khusus admin</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Anda masuk sebagai {ROLE_LABEL[user.role].toLowerCase()} ({user.email}). Panel ini hanya bisa dibuka akun admin.
        </p>
        <Link href="/permintaan" className="mt-6 inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover">
          Ke permintaan saya
        </Link>
      </div>
    );
  }

  const [counts, users] = await Promise.all([countQuotesByStatus(), listUsers()]);
  const totalQuotes = QUOTE_STATUSES.reduce((sum, s) => sum + counts[s], 0);
  const pengguna = users.filter((u) => u.role === "PENGGUNA").length;

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <p className="text-sm font-semibold text-accent">Admin · {user.name}</p>
          <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">Panel admin</h1>
          <p className="mt-2 text-base text-ink-muted">Ringkasan permintaan penawaran dan akun yang terdaftar di SupplierHub.</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 pb-16 sm:px-6 lg:px-8">
        <section aria-labelledby="ringkasan">
          <h2 id="ringkasan" className="text-lg font-bold tracking-tight text-ink">Ringkasan</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Link
              href="/permintaan?status=BARU"
              className="group rounded-xl border border-accent-line bg-accent-soft p-5 transition-colors hover:border-accent"
            >
              <p className="text-sm font-medium text-accent">Perlu dibalas</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-ink">{counts.BARU}</p>
              <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-accent">
                Balas sekarang <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </p>
            </Link>
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="text-sm font-medium text-ink-muted">Total permintaan</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-ink">{totalQuotes}</p>
              <Link href="/permintaan" className="mt-2 inline-block text-sm font-semibold text-accent hover:text-accent-hover">
                Lihat semua
              </Link>
            </div>
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="text-sm font-medium text-ink-muted">Pengguna UMKM</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-ink">{pengguna}</p>
              <p className="mt-2 text-sm text-ink-subtle">{users.length - pengguna} akun admin</p>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {QUOTE_STATUSES.map((s) => (
              <Link key={s} href={`/permintaan?status=${s}`} className="rounded-lg border border-line bg-surface px-4 py-3 hover:bg-surface-muted">
                <dt className="text-xs font-medium text-ink-muted">{STATUS_LABEL[s]}</dt>
                <dd className="mt-0.5 text-xl font-bold tabular-nums text-ink">{counts[s]}</dd>
              </Link>
            ))}
          </dl>
        </section>

        <section aria-labelledby="akun">
          <h2 id="akun" className="text-lg font-bold tracking-tight text-ink">Akun terdaftar</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line bg-surface-muted text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                <tr>
                  <th scope="col" className="px-4 py-3">Nama</th>
                  <th scope="col" className="px-4 py-3">Email</th>
                  <th scope="col" className="px-4 py-3">Peran</th>
                  <th scope="col" className="px-4 py-3">Usaha</th>
                  <th scope="col" className="px-4 py-3 text-right">Permintaan</th>
                  <th scope="col" className="px-4 py-3">Terdaftar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium text-ink">{u.name}</td>
                    <td className="px-4 py-3 text-ink-muted">{u.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                          u.role === "ADMIN" ? "bg-primary text-on-primary" : "bg-surface-muted text-ink"
                        }`}
                      >
                        {ROLE_LABEL[u.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{u.businessName ?? "—"}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink">{u.quoteCount}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-ink-muted">{dateFormat.format(new Date(u.createdAt))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
