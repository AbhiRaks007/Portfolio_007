import { NextResponse } from "next/server";

import { ADMIN_COOKIE, getAdminPassword } from "@/lib/admin";

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = String(formData.get("password") ?? "").trim();

  if (password !== getAdminPassword()) {
    return NextResponse.json(
      { ok: false, message: "Invalid curator password." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE,
    value: "1",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });

  return response;
}
