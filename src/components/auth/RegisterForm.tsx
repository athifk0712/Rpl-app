"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { register } from "@/lib/api";
import { PASSWORD_MIN, safeNextPath } from "@/lib/auth-rules";
import type { RegisterField, RegisterFieldErrors, RegisterInput } from "@/types";
import { authInputClass, FieldError } from "./AuthCard";

const EMPTY: RegisterInput = { name: "", email: "", password: "", businessName: "", phone: "" };

const FIELDS: { name: RegisterField; label: string; type: string; autoComplete: string; hint?: string; placeholder?: string }[] = [
  { name: "name", label: "Nama lengkap", type: "text", autoComplete: "name" },
  { name: "businessName", label: "Nama usaha", type: "text", autoComplete: "organization" },
  { name: "phone", label: "Nomor WhatsApp", type: "tel", autoComplete: "tel", placeholder: "081234567890" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: `Minimal ${PASSWORD_MIN} karakter, berisi huruf dan angka.` },
];

export default function RegisterForm({ next }: { next?: string }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<RegisterFieldErrors>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError("");
    const result = await register(form);
    if (!result.ok) {
      setPending(false);
      setErrors(result.fields);
      setError(result.error);
      return;
    }
    router.replace(safeNextPath(next, "/suppliers"));
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {FIELDS.map(({ name, label, type, autoComplete, hint, placeholder }) => (
        <div key={name}>
          <label htmlFor={`reg-${name}`} className="mb-1 block text-sm font-medium text-ink">{label}</label>
          <input
            id={`reg-${name}`}
            type={type}
            autoComplete={autoComplete}
            placeholder={placeholder}
            value={form[name]}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={errors[name] ? `reg-${name}-error` : undefined}
            onChange={(e) => {
              setForm((f) => ({ ...f, [name]: e.target.value }));
              setErrors((er) => ({ ...er, [name]: undefined }));
            }}
            className={`${authInputClass} ${errors[name] ? "border-red-400" : "border-line-strong"}`}
          />
          {errors[name] ? (
            <FieldError id={`reg-${name}-error`} message={errors[name]} />
          ) : hint ? (
            <p className="mt-1 text-xs text-ink-subtle">{hint}</p>
          ) : null}
        </div>
      ))}
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        {pending ? "Mendaftarkan…" : "Daftar"}
      </button>
    </form>
  );
}
