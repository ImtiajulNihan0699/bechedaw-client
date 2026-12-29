import { GoogleGenAI } from "@google/genai";

import type { ChatTurn } from "@/lib/ai/chat-request";

/**
 * The only place that talks to Gemini.
 *
 * Server-only. GEMINI_API_KEY is read here and nowhere else, has no
 * NEXT_PUBLIC_ prefix, and is never returned to the browser or logged.
 *
 * Method: ai.interactions.create(). The official SDK (@google/genai) directs
 * new code to the Interactions API rather than the older
 * ai.models.generateContent(), which is documented as legacy but still
 * supported. Every field name below is checked against the installed SDK's own
 * type declarations, so `npx tsc --noEmit` verifies them:
 *   system_instruction?: string
 *   generation_config.max_output_tokens?: number
 *   input: Array<{ type: "user_input" | "model_output"; content: [...] }>
 *   store?: boolean          -- false keeps the conversation off Google's side
 *   output_text?: string
 */

/** Pinned by GEMINI_MODEL; this fallback is a current stable Flash release. */
export const DEFAULT_MODEL = "gemini-3.8-flash";

export const MAX_OUTPUT_TOKENS = 700;

/** A blocked or slow network must fail the request, not hang it. */
const REQUEST_TIMEOUT_MS = 20_000;

/**
 * No SDK-level retries.
 *
 * Measured against the live API: with retries on, a quota error took 30 to 60
 * seconds to come back, and the SDK's own `timeout` did not cap that -- it
 * applies per attempt, and the backoff between attempts is on top. Someone
 * asking a question should not watch a spinner for a minute, and the panel
 * already offers "Try again", so a failure is reported straight away.
 */
const MAX_RETRIES = 0;

/**
 * A ceiling this module enforces itself, whatever the SDK does.
 *
 * Promise.race guarantees the route answers, so a stalled or blocked network
 * cannot hold a request open indefinitely.
 */
const HARD_DEADLINE_MS = 25_000;

function deadline(): Promise<never> {
  return new Promise((_resolve, reject) => {
    setTimeout(
      () => reject(new GeminiError("The assistant took too long to answer. Please try again.", 504)),
      HARD_DEADLINE_MS
    );
  });
}

export function geminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

/** Carries the status the route should answer with. */
export class GeminiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
  }
}

/** Reads a status code off whatever the SDK threw, without assuming a shape. */
function errorStatus(error: unknown): number | null {
  if (typeof error !== "object" || error === null) return null;

  const candidate = error as { status?: unknown; code?: unknown };

  if (typeof candidate.status === "number") return candidate.status;
  if (typeof candidate.code === "number") return candidate.code;

  return null;
}

/**
 * Turns the conversation into Interaction steps.
 *
 * Roles are rebuilt here from a validated transcript rather than taken from
 * the browser, so a caller cannot smuggle in a system turn.
 */
function toSteps(turns: ChatTurn[]) {
  return turns.map((turn) =>
    turn.role === "user"
      ? {
          type: "user_input" as const,
          content: [{ type: "text" as const, text: turn.content }],
        }
      : {
          type: "model_output" as const,
          content: [{ type: "text" as const, text: turn.content }],
        }
  );
}

export async function askGemini({
  systemInstruction,
  turns,
}: {
  /** Built on the server. Never influenced by the request body. */
  systemInstruction: string;
  /** Oldest first, ending with the question being asked now. */
  turns: ChatTurn[];
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new GeminiError(
      "The assistant is not configured on this server.",
      503
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  let interaction;

  try {
    interaction = await Promise.race([
      ai.interactions.create(
        {
          model: geminiModel(),
          input: toSteps(turns),
          system_instruction: systemInstruction,
          generation_config: { max_output_tokens: MAX_OUTPUT_TOKENS },
          // Keep no copy on Google's side: the conversation lives only in the
          // browser's React state for as long as the tab is open.
          store: false,
        },
        { timeout: REQUEST_TIMEOUT_MS, maxRetries: MAX_RETRIES }
      ),
      deadline(),
    ]);
  } catch (error) {
    // The deadline above is already a finished answer; do not relabel it.
    if (error instanceof GeminiError) throw error;

    const status = errorStatus(error);

    // Never log the error object itself: it can echo the request, and the
    // request carries the visitor's message.
    console.error(`Gemini request failed (status ${status ?? "unknown"}).`);

    // Observed from the live API: 429 is the quota/rate limit (the free tier
    // caps requests per day per model) and 503 means the model is briefly
    // oversubscribed. Both are worth retrying, so neither is reported as a
    // breakage.
    if (status === 429) {
      throw new GeminiError(
        "The assistant has reached its usage limit for now. Please try again later.",
        429
      );
    }

    if (status === 503) {
      throw new GeminiError(
        "The assistant is busy right now. Please try again in a moment.",
        503
      );
    }

    if (status === 401 || status === 403) {
      throw new GeminiError(
        "The assistant is not configured correctly on this server.",
        503
      );
    }

    throw new GeminiError(
      "The assistant could not be reached. Please try again.",
      502
    );
  }

  const answer = interaction.output_text?.trim();

  if (!answer) {
    throw new GeminiError(
      "The assistant did not return an answer. Please try again.",
      502
    );
  }

  return answer;
}
