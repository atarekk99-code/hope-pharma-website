import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import {
  parseRange,
  registrationRows,
  ticketRows,
  toCsv,
} from "@/lib/reports";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = await getCurrentUser();
  if (!me || !hasPermission(me, "reports.view")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  const url = new URL(req.url);
  const type = url.searchParams.get("type") ?? "registrations";
  const range = parseRange(url.searchParams.get("range") ?? undefined);

  const rows =
    type === "tickets" ? await ticketRows(range) : await registrationRows(range);

  const csv = toCsv(rows);
  const date = new Date().toISOString().slice(0, 10);
  const name = `hope-pharma-${type === "tickets" ? "tickets" : "registrations"}-${date}.csv`;

  // Prepend a UTF-8 BOM so Excel opens the file with the correct encoding.
  return new NextResponse("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
