import { NextResponse } from "next/server";
import type { ApiError } from "@/types";

// Respons standar untuk API yang butuh login.
//   401: belum login / sesi habis.   403: sudah login tetapi perannya tidak berhak.
export function unauthorized() {
  return NextResponse.json<ApiError>({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
}

export function forbidden(error = "Akun Anda tidak memiliki akses untuk aksi ini.") {
  return NextResponse.json<ApiError>({ error }, { status: 403 });
}
