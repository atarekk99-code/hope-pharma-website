import { NextResponse } from "next/server";
import { OPENAI_MODEL, buildSystemPrompt, sanitizeMessages } from "@/lib/ai";
import { localAnswer } from "@/lib/assistant";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lightweight in-memory rate limit (Render runs a persistent Node process).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_REQUESTS;
}

/** Never throws — the built-in answer is the guarantee the widget always replies. */
function safeLocalAnswer(question: string): string {
  try {
    return localAnswer(question);
  } catch {
    return "Sorry, I hit a problem. Please contact us at bd@hope-pharma.com and we'll help you directly.";
  }
}

/** Plain-text reply. `reason` is only surfaced when the caller asks for debug info. */
function textResponse(body: string, reason?: string): Response {
  const headers: Record<string, string> = {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  };
  if (reason) headers["x-assistant-reason"] = reason;
  return new Response(body, { headers });
}

export async function POST(req: Request) {
  const debug = req.headers.get("x-assistant-debug") === "1";
  let lastUser = "";

  try {
    const body = await req.json().catch(() => null);
    const messages = sanitizeMessages(body?.messages);
    if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
      return NextResponse.json(
        { error: "Please type a message." },
        { status: 400 }
      );
    }
    lastUser = messages[messages.length - 1].content;

    // Treat only a well-formed key as usable. A blank, placeholder or malformed
    // value falls back to the built-in knowledge base so the assistant never
    // breaks because of a bad environment variable.
    const rawKey = (process.env.OPENAI_API_KEY ?? "").trim();
    const apiKey = /^sk-[A-Za-z0-9_-]{10,}$/.test(rawKey) ? rawKey : "";

    if (!apiKey) {
      return textResponse(
        safeLocalAnswer(lastUser),
        debug ? "built-in:no-key" : undefined
      );
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (rateLimited(ip)) {
      return NextResponse.json(
        { error: "You're sending messages too quickly. Please wait a moment." },
        { status: 429 }
      );
    }

    let upstream: Response;
    try {
      upstream = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          stream: true,
          temperature: 0.4,
          max_tokens: 500,
          messages: [
            { role: "system", content: buildSystemPrompt() },
            ...messages,
          ],
        }),
      });
    } catch (err) {
      return textResponse(
        safeLocalAnswer(lastUser),
        debug ? `built-in:fetch-failed:${String(err)}` : undefined
      );
    }

    if (!upstream.ok || !upstream.body) {
      const detail = await upstream.text().catch(() => "");
      console.error("OpenAI request failed", upstream.status, detail);
      return textResponse(
        safeLocalAnswer(lastUser),
        debug ? `built-in:openai-${upstream.status}` : undefined
      );
    }

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buffer = "";

    // Turn the OpenAI SSE stream into a plain-text stream of the answer.
    const stream = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") {
            controller.close();
            return;
          }
          try {
            const json = JSON.parse(payload);
            const delta: string | undefined = json?.choices?.[0]?.delta?.content;
            if (delta) controller.enqueue(encoder.encode(delta));
          } catch {
            // Ignore keep-alive comments and partial lines.
          }
        }
      },
      cancel() {
        reader.cancel().catch(() => {});
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    console.error("chat route error", err);
    return textResponse(
      safeLocalAnswer(lastUser),
      debug ? `built-in:exception:${String(err)}` : undefined
    );
  }
}
