import { statusMeta, TONE_BADGE, TONE_BAR, type Tone } from "@/lib/registrations";

export function StatusBadge({ status }: { status: string }) {
  const meta = statusMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_BADGE[meta.tone]}`}
    >
      {meta.label}
    </span>
  );
}

export function ProgressBar({
  percent,
  tone,
}: {
  percent: number;
  tone: Tone;
}) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
      <div
        className={`h-full rounded-full ${TONE_BAR[tone]}`}
        style={{ width: `${Math.max(4, percent)}%` }}
      />
    </div>
  );
}
