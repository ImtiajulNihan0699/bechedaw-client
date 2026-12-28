import { apiRequest } from "@/lib/api-client";
import type { AssistantReply } from "@/types";

/**
 * The Gemini-powered assistant runs on the backend, which grounds its answer
 * in listings read from the database at request time. The frontend only
 * forwards the question and renders what comes back.
 *
 * Rate limited to 20 requests per IP per 10 minutes, and answers 503 when the
 * server has no Gemini key configured.
 */
export function askAssistant(message: string, token?: string | null) {
  return apiRequest<AssistantReply>("/api/assistant/chat", {
    method: "POST",
    body: { message },
    token,
  });
}

export function fetchAssistantStatus() {
  return apiRequest<{ available: boolean; model?: string }>(
    "/api/assistant/status"
  );
}
