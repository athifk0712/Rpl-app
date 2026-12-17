import { NextResponse, type NextRequest } from "next/server";
import { isQuoteStatus, QUOTE_STATUSES } from "@/lib/quote-status";
import { forbidden, unauthorized } from "@/server/api-auth";
import { createQuoteRequest, listQuoteRequests, visibleTo } from "@/server/quote-service";
import { getRequestUser } from "@/server/session";
import type { ApiError, QuoteRequest, QuoteValidationError } from "@/types";

// Wajib login. Admin melihat semua permintaan, pengguna UMKM hanya permintaan miliknya.
export async function GET(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user) return unauthorized();

  const params = request.nextUrl.searchParams;
  const supplierId = params.get("supplierId") || undefined;
  const status = params.get("status") || undefined;
  if (status !== undefined && !isQuoteStatus(status)) {
    return NextResponse.json<ApiError>(
      { error: `Parameter status tidak valid. Gunakan salah satu: ${QUOTE_STATUSES.join(", ")}.` },
      { status: 400 }
    );
  }
  const quotes = await listQuoteRequests({ supplierId, status, ...visibleTo(user) });
  return NextResponse.json<{ total: number; quotes: QuoteRequest[] }>({ total: quotes.length, quotes });
}

// Hanya pengguna UMKM yang membuat permintaan; permintaan tercatat atas nama akunnya.
export async function POST(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user) return unauthorized();
  if (user.role !== "PENGGUNA") return forbidden("Permintaan penawaran dibuat oleh akun pengguna UMKM, bukan admin.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ApiError>({ error: "Body request harus berupa JSON yang valid." }, { status: 400 });
  }

  const result = await createQuoteRequest(body, user.id);
  if (!result.ok) {
    return NextResponse.json<QuoteValidationError>({ error: result.error, fields: result.fields }, { status: result.status });
  }
  return NextResponse.json<QuoteRequest>(result.quote, { status: 201 });
}
