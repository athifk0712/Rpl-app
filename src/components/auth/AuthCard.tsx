import Link from "next/link";
import { Store } from "lucide-react";

// Kerangka halaman Masuk & Daftar.
export default function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
      <Link href="/" className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-primary" aria-label="Beranda SupplierHub">
        <Store className="h-5 w-5 text-on-primary" aria-hidden="true" />
      </Link>
      <h1 className="mt-6 text-balance text-center text-2xl font-bold tracking-tight text-ink">{title}</h1>
      <p className="mt-2 text-pretty text-center text-sm text-ink-muted">{subtitle}</p>
      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-8">{children}</div>
      <p className="mt-6 text-center text-sm text-ink-muted">{footer}</p>
    </div>
  );
}

export const authInputClass =
  "h-11 w-full rounded-lg border bg-surface px-3 text-base text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent sm:text-sm";

export function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-1 text-xs text-red-600">
      {message}
    </p>
  ) : null;
}
