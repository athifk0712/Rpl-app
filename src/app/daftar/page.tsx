import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthCard from "@/components/auth/AuthCard";
import RegisterForm from "@/components/auth/RegisterForm";
import { safeNextPath } from "@/lib/auth-rules";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = { title: "Daftar", robots: { index: false } };

export default async function RegisterPage({ searchParams }: PageProps<"/daftar">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? safeNextPath(next) : undefined;
  if (await getCurrentUser()) redirect(nextPath ?? "/");

  return (
    <AuthCard
      title="Daftar akun UMKM"
      subtitle="Akun dipakai untuk mengirim permintaan penawaran ke supplier dan memantau balasannya."
      footer={
        <>
          Sudah punya akun?{" "}
          <Link href={nextPath ? `/masuk?next=${encodeURIComponent(nextPath)}` : "/masuk"} className="font-semibold text-accent hover:text-accent-hover">
            Masuk
          </Link>
        </>
      }
    >
      <RegisterForm next={nextPath} />
    </AuthCard>
  );
}
