import { NextRequest } from "next/server";
import { POST as loginRoute } from "@/app/api/auth/login/route";
import { SESSION_COOKIE } from "@/lib/auth-rules";
import { DEMO_ADMIN, DEMO_BUDI, DEMO_SARI } from "../../prisma/demo-users";

// Login lewat route handler yang sama dengan browser, lalu pakai cookie sesinya untuk request berikutnya.
// Akun demo dibuat oleh seed di tests/global-setup.ts.
export const ACCOUNTS = { admin: DEMO_ADMIN, sari: DEMO_SARI, budi: DEMO_BUDI };
export type AccountName = keyof typeof ACCOUNTS;

export async function login(email: string, password: string) {
  return loginRoute(
    new NextRequest("http://localhost/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) })
  );
}

const cache = new Map<AccountName, Promise<string>>();

// Header Cookie siap pakai, mis. "sh_session=abc…". Satu login per akun per file test.
export function sessionCookie(account: AccountName): Promise<string> {
  if (!cache.has(account)) {
    const { email, password } = ACCOUNTS[account];
    cache.set(
      account,
      login(email, password).then((res) => {
        const token = res.cookies.get(SESSION_COOKIE)?.value;
        if (!token) throw new Error(`Login akun demo ${email} gagal (status ${res.status}).`);
        return `${SESSION_COOKIE}=${token}`;
      })
    );
  }
  return cache.get(account)!;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  // Nama akun demo, atau header Cookie mentah; kosong = tamu.
  as?: AccountName;
  cookie?: string;
}

export async function apiRequest(path: string, { method = "GET", body, as, cookie }: RequestOptions = {}) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const sessionHeader = cookie ?? (as ? await sessionCookie(as) : undefined);
  if (sessionHeader) headers.cookie = sessionHeader;
  return new NextRequest(new URL(path, "http://localhost"), {
    method,
    headers,
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}
