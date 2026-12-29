import { NextRequest, NextResponse } from "next/server";

import {
  MAX_BODY_BYTES,
  MAX_MESSAGE_LENGTH,
  parseChatRequest,
} from "@/lib/ai/chat-request";
import { GeminiError, askGemini, isGeminiConfigured } from "@/lib/ai/gemini";
import { listingDataBlock, lookUpListings } from "@/lib/ai/listing-search";
import { checkRateLimit, rateLimitKey } from "@/lib/ai/rate-limit";
import { SYSTEM_INSTRUCTION, WEBSITE_CONTEXT } from "@/lib/ai/website-context";
import { getServerUser } from "@/lib/auth-server";

/**
 * The Bechedaw Assistant.
 *
 *   browser -> this route -> validation -> rate limit -> optional session
 *                         -> GET /api/listings on the Express backend
 *                         -> Gemini -> answer
 *
 * The Gemini key is read only inside src/lib/ai/gemini.ts, on the server. It
 * is not a NEXT_PUBLIC_ variable, never reaches the browser, and is never
 * logged.
 *
 * What is sent to Gemini: the fixed system instruction, the static site facts,
 * public listing rows, and the conversation the browser is holding. The
 * signed-in account is used for the rate-limit key and nothing else -- no
 * name, email, order, payment or dashboard data is sent.
 */

/** Set CHATBOT_REQUIRE_AUTH=true to close the assistant to guests. */
function requiresAuth(): boolean {
  return process.env.CHATBOT_REQUIRE_AUTH?.trim().toLowerCase() === "true";
}

function clientIp(request: NextRequest): string | null {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const direct = forwardedFor?.split(",")[0]?.trim();

  if (direct) return direct;

  return request.headers.get("x-real-ip")?.trim() || null;
}

export async function POST(request: NextRequest) {
  try {
    if (!isGeminiConfigured()) {
      return NextResponse.json(
        { message: "The assistant is not available on this server." },
        { status: 503 }
      );
    }

    // Refuse an oversized body before reading it.
    const declaredLength = Number(request.headers.get("content-length") ?? 0);

    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { message: "That request is too large." },
        { status: 413 }
      );
    }

    const text = await request.text();

    if (text.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { message: "That request is too large." },
        { status: 413 }
      );
    }

    let raw: unknown;

    try {
      raw = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { message: "Expected a JSON body." },
        { status: 400 }
      );
    }

    const parsed = parseChatRequest(raw);

    if (!parsed.ok) {
      return NextResponse.json({ message: parsed.message }, { status: 400 });
    }

    /**
     * The session is optional. Guests chat too, so this only identifies the
     * visitor for rate limiting and for the CHATBOT_REQUIRE_AUTH switch. Being
     * signed in grants no extra access: the assistant reads nothing private
     * for anybody.
     */
    const user = await getServerUser();

    if (requiresAuth() && !user) {
      return NextResponse.json(
        { message: "Please sign in to use the assistant." },
        { status: 401 }
      );
    }

    const limit = await checkRateLimit(
      rateLimitKey({ ip: clientIp(request), userId: user?.id ?? null })
    );

    if (!limit.allowed) {
      return NextResponse.json(
        {
          message: limit.unavailable
            ? "The assistant is unavailable right now. Please try again shortly."
            : "You have sent a lot of messages. Please wait a little before asking again.",
        },
        {
          status: limit.unavailable ? 503 : 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    // Real listings for anything about what is for sale.
    const lookup = await lookUpListings(parsed.value.message);
    const listingData = listingDataBlock(lookup);

    const systemInstruction = [
      SYSTEM_INSTRUCTION,
      "",
      "MARKETPLACE INFORMATION",
      WEBSITE_CONTEXT,
      ...(listingData ? ["", listingData] : []),
    ].join("\n");

    const answer = await askGemini({
      systemInstruction,
      turns: [
        ...parsed.value.history,
        { role: "user", content: parsed.value.message },
      ],
    });

    return NextResponse.json({
      answer,
      /** Lets the UI say when an answer was grounded in live listings. */
      listingsFound: lookup.listings.length,
      listingsUnavailable: lookup.failed,
    });
  } catch (error) {
    if (error instanceof GeminiError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.status }
      );
    }

    // Deliberately not logging the error object: it can quote the request,
    // and the request carries the visitor's message.
    console.error("Chat route failed unexpectedly.");

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

/** Anything other than POST. */
export function GET() {
  return NextResponse.json(
    { message: `Send a POST with a message of up to ${MAX_MESSAGE_LENGTH} characters.` },
    { status: 405 }
  );
}
