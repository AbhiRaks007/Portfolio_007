import { NextResponse } from "next/server";

import { hasAdminCookie } from "@/lib/admin";
import { removePhoto } from "@/lib/gallery";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasAdminCookie(request.headers.get("cookie"))) {
    return NextResponse.json({ message: "Admin access required." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { id?: string } | null;
  const id = body?.id?.trim();

  if (!id) {
    return NextResponse.json({ message: "Missing photo id." }, { status: 400 });
  }

  const removed = await removePhoto(id);

  if (!removed) {
    return NextResponse.json({ message: "Photo not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}