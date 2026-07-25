import crypto from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { GENRES, isGenreKey, type GenreKey } from "@/lib/genres";

export type GalleryPhoto = {
  id: string;
  genre: GenreKey;
  title: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
};

export type GallerySnapshot = {
  photos: GalleryPhoto[];
  genres: typeof GENRES;
};

const DATA_DIRECTORY = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIRECTORY, "gallery.json");
const UPLOAD_DIRECTORY = path.join(process.cwd(), "public", "uploads");

const EMPTY_SNAPSHOT: GallerySnapshot = {
  photos: [],
  genres: GENRES
};

async function ensureStorage() {
  await mkdir(DATA_DIRECTORY, { recursive: true });
  await mkdir(UPLOAD_DIRECTORY, { recursive: true });

  if (!existsSync(DATA_FILE)) {
    await writeFile(DATA_FILE, JSON.stringify(EMPTY_SNAPSHOT, null, 2), "utf8");
  }
}

async function readSnapshotFile(): Promise<GallerySnapshot> {
  await ensureStorage();
  const raw = await readFile(DATA_FILE, "utf8");

  try {
    const parsed = JSON.parse(raw) as Partial<GallerySnapshot>;
    return {
      photos: Array.isArray(parsed.photos) ? parsed.photos.filter(Boolean) : [],
      genres: GENRES
    };
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

async function writeSnapshotFile(snapshot: GallerySnapshot) {
  await ensureStorage();
  await writeFile(DATA_FILE, JSON.stringify(snapshot, null, 2), "utf8");
}

function stripExtension(fileName: string) {
  const baseName = path.parse(fileName).name.replace(/[_-]+/g, " ").trim();
  return baseName || "Untitled";
}

function inferExtension(file: File) {
  const fromName = path.extname(file.name).toLowerCase();
  if (fromName) {
    return fromName;
  }

  if (file.type === "image/png") return ".png";
  if (file.type === "image/webp") return ".webp";
  if (file.type === "image/gif") return ".gif";
  if (file.type === "image/avif") return ".avif";
  if (file.type === "image/jpeg" || file.type === "image/jpg") return ".jpg";

  return ".jpg";
}

export async function getGallerySnapshot() {
  return readSnapshotFile();
}

export async function addPhotos(
  uploads: Array<{ genre: string; title: string; file: File }>
) {
  const snapshot = await readSnapshotFile();
  const createdPhotos: GalleryPhoto[] = [];

  for (const upload of uploads) {
    if (!isGenreKey(upload.genre)) {
      continue;
    }

    const buffer = Buffer.from(await upload.file.arrayBuffer());
    const extension = inferExtension(upload.file);
    const fileName = `${crypto.randomUUID()}${extension}`;
    const filePath = path.join(UPLOAD_DIRECTORY, fileName);
    const title = upload.title.trim() || stripExtension(upload.file.name);

    await writeFile(filePath, buffer);

    const photo: GalleryPhoto = {
      id: crypto.randomUUID(),
      genre: upload.genre,
      title,
      fileName,
      originalName: upload.file.name,
      mimeType: upload.file.type || "application/octet-stream",
      size: upload.file.size,
      createdAt: new Date().toISOString()
    };

    createdPhotos.unshift(photo);
    snapshot.photos.unshift(photo);
  }

  await writeSnapshotFile(snapshot);

  return createdPhotos;
}

export async function removePhoto(id: string) {
  const snapshot = await readSnapshotFile();
  const photo = snapshot.photos.find((entry) => entry.id === id);

  if (!photo) {
    return false;
  }

  snapshot.photos = snapshot.photos.filter((entry) => entry.id !== id);
  await writeSnapshotFile(snapshot);

  const filePath = path.join(UPLOAD_DIRECTORY, photo.fileName);
  if (existsSync(filePath)) {
    await unlink(filePath);
  }

  return true;
}
