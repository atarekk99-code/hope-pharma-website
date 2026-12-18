import { type Tone } from "@/lib/registrations";

export const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB per file

export const ALLOWED_EXTENSIONS = [
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "doc",
  "docx",
  "xls",
  "xlsx",
] as const;

export type RequestStatusMeta = { key: string; label: string; tone: Tone };

// Status of a document the team asked the client to provide.
export const REQUEST_STATUSES: RequestStatusMeta[] = [
  { key: "REQUESTED", label: "Requested", tone: "warn" },
  { key: "UPLOADED", label: "Uploaded", tone: "info" },
  { key: "APPROVED", label: "Approved", tone: "success" },
  { key: "REJECTED", label: "Rejected", tone: "danger" },
];

export function requestStatusMeta(key: string): RequestStatusMeta {
  return (
    REQUEST_STATUSES.find((s) => s.key === key) ?? {
      key,
      label: key,
      tone: "neutral",
    }
  );
}

// Review state of an uploaded file.
export const REVIEW_STATUSES: RequestStatusMeta[] = [
  { key: "PENDING", label: "Pending review", tone: "warn" },
  { key: "APPROVED", label: "Approved", tone: "success" },
  { key: "REJECTED", label: "Rejected", tone: "danger" },
];

export function reviewStatusMeta(key: string): RequestStatusMeta {
  return (
    REVIEW_STATUSES.find((s) => s.key === key) ?? {
      key,
      label: key,
      tone: "neutral",
    }
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileExtension(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx + 1).toLowerCase() : "";
}

export function validateFile(
  name: string,
  size: number
): { ok: true } | { ok: false; error: string } {
  if (size <= 0) return { ok: false, error: "The file is empty." };
  if (size > MAX_FILE_SIZE) {
    return { ok: false, error: `Files must be under ${formatBytes(MAX_FILE_SIZE)}.` };
  }
  const ext = fileExtension(name);
  if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    return {
      ok: false,
      error: `Unsupported file type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}.`,
    };
  }
  return { ok: true };
}
