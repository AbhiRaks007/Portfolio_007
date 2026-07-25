import { NextResponse } from "next/server";

import { hasAdminCookie } from "@/lib/admin";
import { getGallerySnapshot } from "@/lib/gallery";

export async function GET(request: Request) {
  const snapshot = await getGallerySnapshot();

  return NextResponse.json({
    ...snapshot,
    isAdmin: hasAdminCookie(request.headers.get("cookie"))
  });
}
