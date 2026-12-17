import type { QuoteStatus, RegisterFieldErrors, RegisterInput, UserRole } from "@/types";

// Aturan autentikasi & hak akses tanpa akses database, sehingga bisa dipakai di server, browser, dan unit test.

export const SESSION_COOKIE = "sh_session";
export const SESSION_DAYS = 7;
export const SESSION_MAX_AGE_SECONDS = SESSION_DAYS * 24 * 60 * 60;

export const USER_ROLES: readonly UserRole[] = ["ADMIN", "PENGGUNA"];

export const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN: "Admin",
  PENGGUNA: "Pengguna UMKM",
};

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && USER_ROLES.includes(value as UserRole);
}

// Siapa yang boleh memindahkan RFQ ke status tertentu:
//   DIBALAS                         → ADMIN (mewakili supplier membalas dengan harga)
//   DITERIMA / DITOLAK / DIBATALKAN → PENGGUNA pemilik permintaan
// Kepemilikan dicek terpisah di quote-service; di sini hanya peran.
export const STATUS_ACTOR: Record<QuoteStatus, UserRole | null> = {
  BARU: null,
  DIBALAS: "ADMIN",
  DITERIMA: "PENGGUNA",
  DITOLAK: "PENGGUNA",
  DIBATALKAN: "PENGGUNA",
};

export function canChangeQuoteStatus(role: UserRole, next: QuoteStatus): boolean {
  return STATUS_ACTOR[next] === role;
}

export function statusForbiddenMessage(next: QuoteStatus): string {
  return STATUS_ACTOR[next] === "ADMIN"
    ? "Hanya admin (mewakili supplier) yang dapat membalas permintaan penawaran."
    : "Hanya pengguna pemilik permintaan yang dapat menerima, menolak, atau membatalkannya.";
}

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^(\+62|62|0)8\d{7,12}$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeEmail(value: unknown): string {
  return text(value).toLowerCase();
}

export function passwordProblem(password: string): string | null {
  if (password.length < PASSWORD_MIN) return `Password minimal ${PASSWORD_MIN} karakter.`;
  if (password.length > PASSWORD_MAX) return `Password maksimal ${PASSWORD_MAX} karakter.`;
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) return "Password harus berisi huruf dan angka.";
  return null;
}

// Validasi formulir pendaftaran pengguna UMKM. Nomor WhatsApp disimpan dalam format 62….
export function parseRegistration(body: unknown): { input: RegisterInput; errors: RegisterFieldErrors } {
  const raw = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const input: RegisterInput = {
    name: text(raw.name),
    email: normalizeEmail(raw.email),
    // Password tidak di-trim: spasi adalah bagian dari password.
    password: typeof raw.password === "string" ? raw.password : "",
    businessName: text(raw.businessName),
    phone: text(raw.phone).replace(/[\s-]/g, ""),
  };
  const errors: RegisterFieldErrors = {};

  if (input.name.length < 2) errors.name = "Nama wajib diisi (minimal 2 karakter).";
  else if (input.name.length > 100) errors.name = "Nama maksimal 100 karakter.";
  if (!EMAIL_PATTERN.test(input.email)) errors.email = "Email tidak valid. Contoh: nama@usaha.id.";
  else if (input.email.length > 254) errors.email = "Email terlalu panjang.";
  const pw = passwordProblem(input.password);
  if (pw) errors.password = pw;
  if (input.businessName.length < 2) errors.businessName = "Nama usaha wajib diisi (minimal 2 karakter).";
  else if (input.businessName.length > 100) errors.businessName = "Nama usaha maksimal 100 karakter.";
  if (!PHONE_PATTERN.test(input.phone)) errors.phone = "Nomor WhatsApp tidak valid. Contoh: 081234567890.";
  else input.phone = input.phone.replace(/^(\+62|62|0)/, "62");

  return { input, errors };
}

// Tujuan setelah login hanya boleh path di situs ini, supaya ?next= tidak bisa dipakai untuk open redirect.
export function safeNextPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
