import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthCard from "@/components/auth/AuthCard";
import LoginForm from "@/components/auth/LoginForm";
import { safeNextPath } from "@/lib/auth-rules";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = { title: "Masuk", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/masuk">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? safeNextPath(next) : undefined;
  const user = await getCurrentUser();
  if (user) redirect(nextPath ?? (user.role === "ADMIN" ? "/admin" : "/permintaan"));

  return (
    <AuthCard
      title="Masuk ke SupplierHub"
      subtitle="Masuk untuk mengirim dan memantau permintaan penawaran, atau mengelola platform sebagai admin."
      footer={
        <>
          Belum punya akun?{" "}
          <Link href={nextPath ? `/daftar?next=${encodeURIComponent(nextPath)}` : "/daftar"} className="font-semibold text-accent hover:text-accent-hover">
            Daftar sebagai pengguna UMKM
          </Link>
        </>
      }
    >
      <LoginForm next={nextPath} />
    </AuthCard>
  );
}
