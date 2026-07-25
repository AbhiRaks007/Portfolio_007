import { NextResponse } from "next/server";

import { hasAdminCookie } from "@/lib/admin";
import { addPhotos } from "@/lib/gallery";
import { isGenreKey } from "@/lib/genres";

export const runtime = "nodejs";

function tidyTitle(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
}

export async function POST(request: Request) {
  if (!hasAdminCookie(request.headers.get("cookie"))) {
    return NextResponse.json({ message: "Admin access required." }, { status: 401 });
  }

  const formData = await request.formData();
  const genre = String(formData.get("genre") ?? "").trim();

  if (!isGenreKey(genre)) {
    return NextResponse.json({ message: "Choose a valid genre." }, { status: 400 });
  }

  const files = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (!files.length) {
    return NextResponse.json({ message: "Pick at least one image." }, { status: 400 });
  }

  const titleInput = String(formData.get("title") ?? "").trim();
  const createdPhotos = await addPhotos(
    files.map((file, index) => ({
      genre,
      title:
        files.length === 1
          ? titleInput || tidyTitle(file.name)
          : titleInput
            ? `${titleInput} ${index + 1}`
            : tidyTitle(file.name),
      file
    }))
  );

  return NextResponse.json({ photos: createdPhotos });
}
