import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

// Disk storage. Files are kept OUTSIDE /public so they can never be fetched
// without going through the authenticated /api/files route.
// In production (Render) UPLOAD_DIR points at the mounted persistent disk so
// uploads survive redeploys; locally it falls back to ./storage/uploads.
const ROOT = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "storage", "uploads");

export async function saveFile(
  companyId: string,
  file: File
): Promise<{ storedName: string; size: number }> {
  const dir = path.join(ROOT, companyId);
  await fs.mkdir(dir, { recursive: true });
  const ext = file.name.slice(file.name.lastIndexOf(".")).replace(/[^.\w]/g, "");
  const storedName = `${crypto.randomUUID()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(dir, storedName), buffer);
  return { storedName, size: buffer.length };
}

export function filePath(companyId: string, storedName: string): string {
  return path.join(ROOT, companyId, path.basename(storedName));
}

export async function readFile(
  companyId: string,
  storedName: string
): Promise<Buffer> {
  return fs.readFile(filePath(companyId, storedName));
}
