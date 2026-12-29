/**
 * A single turn of conversation, after validation.
 *
 * Declared here rather than beside the Gemini client so that a client
 * component importing MAX_MESSAGE_LENGTH from this module can never pull the
 * Gemini SDK -- or the key it reads -- into the browser bundle.
 */
export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

/**
 * Validation for whatever the browser posts to /api/chat.
 *
 * Nothing from the request is trusted. Only two roles are accepted, so a
 * caller cannot slip in a "system" turn to rewrite the assistant's
 * instructions, and the system instruction itself is never read from the body.
 */

export const MAX_MESSAGE_LENGTH = 2000;

/** Turns of prior conversation forwarded to the model, newest kept. */
export const MAX_HISTORY_TURNS = 12;

/** Guards against a huge body before it is parsed. */
export const MAX_BODY_BYTES = 64 * 1024;

export type ParsedChatRequest = {
  message: string;
  /** Oldest first, already trimmed to MAX_HISTORY_TURNS. */
  history: ChatTurn[];
};

export type ParseResult =
  | { ok: true; value: ParsedChatRequest }
  | { ok: false; message: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Reads one history entry.
 *
 * A malformed entry fails the whole request rather than being dropped
 * silently, so a caller cannot probe for what the filter lets through.
 */
function parseTurn(entry: unknown): ChatTurn | null {
  if (!isPlainObject(entry)) return null;

  const { role, content } = entry;

  if (role !== "user" && role !== "assistant") return null;
  if (typeof content !== "string") return null;

  const trimmed = content.trim();

  if (trimmed.length === 0 || trimmed.length > MAX_MESSAGE_LENGTH) return null;

  return { role, content: trimmed };
}

export function parseChatRequest(raw: unknown): ParseResult {
  if (!isPlainObject(raw)) {
    return { ok: false, message: "Expected a JSON object." };
  }

  const { message, history } = raw;

  if (typeof message !== "string") {
    return { ok: false, message: "A message is required." };
  }

  const trimmed = message.trim();

  if (trimmed.length === 0) {
    return { ok: false, message: "Please type a question first." };
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      message: `Please keep your question under ${MAX_MESSAGE_LENGTH} characters.`,
    };
  }

  if (history !== undefined && !Array.isArray(history)) {
    return { ok: false, message: "Conversation history must be a list." };
  }

  const parsedHistory: ChatTurn[] = [];

  for (const entry of history ?? []) {
    const turn = parseTurn(entry);

    if (!turn) {
      return { ok: false, message: "Conversation history is not valid." };
    }

    parsedHistory.push(turn);
  }

  return {
    ok: true,
    value: {
      message: trimmed,
      // Keep the most recent turns; the oldest fall away.
      history: parsedHistory.slice(-MAX_HISTORY_TURNS),
    },
  };
}
