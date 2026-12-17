import { NextResponse, type NextRequest } from "next/server";
import { forbidden, unauthorized } from "@/server/api-auth";
import { listUsers } from "@/server/auth-service";
import { getRequestUser } from "@/server/session";
import type { AdminUserRow } from "@/types";

// Khusus admin: daftar akun beserta jumlah permintaan penawaran masing-masing.
export async function GET(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden("Halaman ini khusus admin.");
  const users = await listUsers();
  return NextResponse.json<{ total: number; users: AdminUserRow[] }>({ total: users.length, users });
}
