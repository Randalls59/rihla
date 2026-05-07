/**
 * POST /api/parse-trip
 *
 * Converts a free-text trip brief into a structured TripIntent object.
 * Uses Google Gemini (free tier) with JSON mode for structured output.
 * Falls back to a deterministic regex parser when GEMINI_API_KEY is absent.
 */

import { NextRequest, NextResponse } from "next/server";
import type { TripIntent } from "@/lib/types";

const SYSTEM_PROMPT = `You are a travel intent extractor. Read the user's trip request and return a JSON object with these exact fields:

{
  "origin": string | null,           // departure city, e.g. "Austin, TX"
  "destination": string | null,      // destination, e.g. "Tokyo, Japan"
  "departureDate": string | null,    // ISO date YYYY-MM-DD or null
  "returnDate": string | null,       // ISO date YYYY-MM-DD or null
  "nights": number | null,           // trip length in nights
  "travelers": number,               // default 1
  "budgetTotal": number | null,      // total USD budget
  "budgetFlight": number | null,     // ~35% of budgetTotal if not stated
  "budgetHotel": number | null,      // ~45% of budgetTotal if not stated
  "includesFlight": boolean,         // true unless explicitly driving
  "includesHotel": boolean,          // true unless explicitly stated
  "includesCar": boolean,            // true only if car mentioned
  "vibes": string[],                 // from: luxury, budget, family, romantic, adventure, food, beach, city, nature, culture, balanced
  "flexibleDates": boolean,          // true if no fixed dates
  "missingFields": string[]          // fields you couldn't determine
}

Rules:
- Only extract what is stated. Never invent dates or budgets.
- Return valid JSON only. No markdown, no explanation.`;

// ── Gemini structured parse ───────────────────────────────────────────────────

async function parseWithGemini(message: string): Promise<TripIntent> {
  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0,
    },
  });

  const result = await model.generateContent(
    `${SYSTEM_PROMPT}\n\nUser request: ${message}`
  );

  const text = result.response.text();
  const parsed = JSON.parse(text) as Omit<TripIntent, "rawMessage">;
  return { ...parsed, rawMessage: message };
}

// ── Deterministic regex fallback (no API key required) ────────────────────────

function mockParse(message: string): TripIntent {
  const lower = message.toLowerCase();

  const destMatch =
    lower.match(/\bin\s+([a-z][a-z\s,]+?)(?:\s+from|\s+for|\s+under|\s+,|$)/i) ||
    lower.match(/\bto\s+([a-z][a-z\s,]+?)(?:\s+from|\s+for|\s+under|\s+,|$)/i);
  const destination = destMatch ? toTitleCase(destMatch[1].trim()) : null;

  const originMatch = lower.match(/\bfrom\s+([a-z][a-z\s,]+?)(?:\s+for|\s+under|\s+,|$)/i);
  const origin = originMatch ? toTitleCase(originMatch[1].trim()) : null;

  const nightsMatch = lower.match(/(\d+)\s*(?:nights?|days?)/i);
  const nights = nightsMatch ? parseInt(nightsMatch[1]) : null;

  const budgetMatch = lower.match(/\$\s*([\d,]+)\s*k?\b/i);
  let budgetTotal: number | null = null;
  if (budgetMatch) {
    const raw = parseInt(budgetMatch[1].replace(",", ""));
    const afterMatch = lower.slice((budgetMatch.index ?? 0) + budgetMatch[0].length);
    budgetTotal = afterMatch.startsWith("k") || budgetMatch[0].toLowerCase().endsWith("k")
      ? raw * 1000 : raw;
  }

  const travMatch = lower.match(/\bfor\s+(\d+)\s*(?:people|persons?|travelers?|guests?|adults?|of us)\b/i)
    || lower.match(/(\d+)\s*(?:people|persons?|travelers?|guests?|adults?)\b/i);
  const travelers = travMatch ? parseInt(travMatch[1]) : 1;

  const includesCar = /\bcar\b|\brent\s*a?\s*car|\bdrive|\brental\b/.test(lower);
  const includesFlight = !/\bno\s+flight|\bdriving\b|\broad\s*trip\b/.test(lower);

  const vibes: string[] = [];
  if (/luxury|5[\s-]?star|premium|business\s*class/.test(lower)) vibes.push("luxury");
  if (/budget|cheap|affordable|backpack/.test(lower)) vibes.push("budget");
  if (/family|kids|children/.test(lower)) vibes.push("family");
  if (/honeymoon|romantic|couples?/.test(lower)) vibes.push("romantic");
  if (/adventure|hike|outdoors|trek/.test(lower)) vibes.push("adventure");
  if (/food|eat|cuisine|foodie/.test(lower)) vibes.push("food");
  if (/beach|resort|ocean|coast/.test(lower)) vibes.push("beach");
  if (/city|urban|downtown/.test(lower)) vibes.push("city");
  if (vibes.length === 0) vibes.push("balanced");

  const missing: string[] = [];
  if (!destination) missing.push("destination");
  if (!origin) missing.push("origin");
  if (!budgetTotal) missing.push("budgetTotal");
  if (!nights) missing.push("nights");

  return {
    origin, destination,
    departureDate: null, returnDate: null,
    nights, travelers, budgetTotal,
    budgetFlight: budgetTotal ? Math.round(budgetTotal * 0.35) : null,
    budgetHotel: budgetTotal ? Math.round(budgetTotal * 0.45) : null,
    includesFlight, includesHotel: true, includesCar,
    vibes, flexibleDates: true,
    missingFields: missing,
    rawMessage: message,
  };
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  let message = "";
  try {
    const body = await req.json();
    message = (body.message ?? "").trim();
    if (!message) {
      return NextResponse.json({ error: "message is required", code: "MISSING_MESSAGE" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body", code: "MISSING_MESSAGE" }, { status: 400 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ intent: mockParse(message), source: "mock" });
  }

  try {
    const intent = await parseWithGemini(message);
    return NextResponse.json({ intent, source: "gemini" });
  } catch (err) {
    console.error("[parse-trip] Gemini failed:", err);
    return NextResponse.json({ intent: mockParse(message), source: "mock-fallback", warning: String(err) });
  }
}

function toTitleCase(str: string) {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}
