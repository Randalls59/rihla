/**
 * POST /api/chat
 *
 * Streaming AI travel concierge powered by Google Gemini (free tier).
 * Falls back to a mock stream when GEMINI_API_KEY is not set.
 *
 * Stream events (newline-delimited JSON)
 * ──────────────────────────────────────
 * { "type": "delta",    "text": "..." }
 * { "type": "done",     "intent": TripIntent }
 * { "type": "need_more" }
 * { "type": "error",    "message": "..." }
 */

import { NextRequest } from "next/server";

const SYSTEM = `You are Voyai, a sharp, friendly AI travel concierge. Your job is to collect enough information to plan a trip, then confirm you're ready to search.

You need to know:
1. Origin city (where they're flying from)
2. Destination (where they want to go)
3. Travel dates OR trip length in nights
4. Number of travelers
5. Approximate total budget in USD
6. Whether they want flights / hotel / car rental

Rules:
- Ask only 1–2 missing fields per message. Never dump all questions at once.
- Be warm, conversational, and brief. Keep replies under 3 sentences.
- When you have origin, destination, nights/dates, and budget — say EXACTLY this on its own line at the end of your message:
  [INTENT_COMPLETE]
- If you already have all the info, skip directly to [INTENT_COMPLETE].
- Do not invent or assume budget, dates, or origin. Ask if missing.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// ── Mock stream (no API key) ─────────────────────────────────────────────────

const MOCK_REPLIES = [
  "Love it! What dates are you thinking, or are you flexible on timing?",
  "Got it. And is it just you traveling, or are you bringing anyone along?",
  "Perfect. Last thing — what's your rough total budget for the whole trip?",
  "Great, I have everything I need. Building your itinerary now… [INTENT_COMPLETE]",
];

async function* mockStream(turnIndex: number): AsyncGenerator<string> {
  const reply = MOCK_REPLIES[Math.min(turnIndex, MOCK_REPLIES.length - 1)];
  for (const word of reply.split(" ")) {
    yield word + " ";
    await sleep(55);
  }
}

// ── Gemini stream ─────────────────────────────────────────────────────────────

async function* geminiStream(messages: ChatMessage[]): AsyncGenerator<string> {
  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: SYSTEM,
  });

  // Convert messages to Gemini history format
  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const lastMessage = messages[messages.length - 1]?.content ?? "";

  const chat = model.startChat({ history });
  const result = await chat.sendMessageStream(lastMessage);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) yield text;
  }
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const { messages = [], intent = {} } = await req.json();

  const encoder = new TextEncoder();
  const hasKey = Boolean(process.env.GEMINI_API_KEY);

  const assistantTurns = (messages as ChatMessage[]).filter(
    (m) => m.role === "assistant"
  ).length;

  const stream = new ReadableStream({
    async start(controller) {
      function send(obj: Record<string, unknown>) {
        controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      }

      try {
        let fullText = "";

        const gen = hasKey
          ? geminiStream(messages as ChatMessage[])
          : mockStream(assistantTurns);

        for await (const chunk of gen) {
          fullText += chunk;
          send({ type: "delta", text: chunk });
        }

        const intentComplete = fullText.includes("[INTENT_COMPLETE]");
        const cleanText = fullText.replace("[INTENT_COMPLETE]", "").trim();

        if (intentComplete) {
          let finalIntent = intent;
          if (hasKey) {
            try {
              const parseRes = await fetch(
                new URL("/api/parse-trip", req.url).toString(),
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    message: (messages as ChatMessage[])
                      .map((m) => m.content)
                      .join(" "),
                  }),
                }
              );
              const parsed = await parseRes.json();
              finalIntent = parsed.intent ?? intent;
            } catch {
              // keep existing intent
            }
          }
          send({ type: "done", text: cleanText, intent: finalIntent });
        } else {
          send({ type: "need_more" });
        }
      } catch (err) {
        send({ type: "error", message: String(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
