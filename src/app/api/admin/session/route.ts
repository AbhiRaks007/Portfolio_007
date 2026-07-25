import { NextResponse } from "next/server";

import { hasAdminCookie } from "@/lib/admin";

export async function GET(request: Request) {
  return NextResponse.json({
    isAdmin: hasAdminCookie(request.headers.get("cookie"))
  });
}
