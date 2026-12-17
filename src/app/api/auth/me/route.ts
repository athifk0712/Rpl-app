import { NextResponse, type NextRequest } from "next/server";
import { unauthorized } from "@/server/api-auth";
import { getRequestUser } from "@/server/session";
import type { SessionUser } from "@/types";

export async function GET(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user) return unauthorized();
  return NextResponse.json<{ user: SessionUser }>({ user });
}
