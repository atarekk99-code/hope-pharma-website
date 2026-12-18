import { formatDateTime } from "@/lib/tickets";

export type ThreadMessage = {
  id: string;
  body: string;
  isStaff: boolean;
  createdAt: string | Date;
  authorName?: string | null;
};

export function TicketThread({ messages }: { messages: ThreadMessage[] }) {
  if (messages.length === 0) {
    return <p className="text-sm text-slatey">No messages yet.</p>;
  }

  return (
    <ol className="space-y-4">
      {messages.map((m) => (
        <li
          key={m.id}
          className={`flex ${m.isStaff ? "justify-start" : "justify-end"}`}
        >
          <div
            className={`max-w-[85%] rounded-2xl border p-4 ${
              m.isStaff
                ? "border-ink/10 bg-white"
                : "border-brand/20 bg-brand-soft/50"
            }`}
          >
            <p className="whitespace-pre-line text-sm text-ink">{m.body}</p>
            <p className="mt-2 text-xs text-slatey">
              {m.authorName ?? (m.isStaff ? "HOPE Pharma team" : "Client")} ·{" "}
              {formatDateTime(m.createdAt)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
