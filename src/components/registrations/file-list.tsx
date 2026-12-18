import { reviewStatusMeta, formatBytes } from "@/lib/documents";
import { TONE_BADGE, formatDate } from "@/lib/registrations";

export type FileRow = {
  id: string;
  fileName: string;
  size: number;
  reviewStatus: string;
  reviewNote: string | null;
  createdAt: string | Date;
  uploaderName?: string | null;
};

export function FileList({ files }: { files: FileRow[] }) {
  if (files.length === 0) {
    return <p className="text-sm text-slatey">No files uploaded yet.</p>;
  }

  return (
    <ul className="divide-y divide-ink/5">
      {files.map((f) => {
        const meta = reviewStatusMeta(f.reviewStatus);
        return (
          <li
            key={f.id}
            className="flex flex-wrap items-center justify-between gap-2 py-2.5"
          >
            <div className="min-w-0">
              <a
                href={`/api/files/${f.id}`}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-brand transition hover:text-brand-dark"
              >
                {f.fileName}
              </a>
              <p className="text-xs text-slatey">
                {formatBytes(f.size)} · {formatDate(f.createdAt)}
                {f.uploaderName ? ` · ${f.uploaderName}` : ""}
              </p>
              {f.reviewNote ? (
                <p className="text-xs text-slatey">Note: {f.reviewNote}</p>
              ) : null}
            </div>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_BADGE[meta.tone]}`}
            >
              {meta.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
