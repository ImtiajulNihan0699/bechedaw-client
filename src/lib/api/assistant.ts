import { apiRequest } from "@/lib/api-client";
import type { AssistantReply } from "@/types";

/**
 * The Gemini-powered assistant lives on the backend, which grounds its answer
 * in real listing data. The frontend only forwards the question and renders
 * whatever comes back -- it never writes an answer itself.
 */
export function askAssistant(message: string, token?: string | null) {
  return apiRequest<AssistantReply>("/api/assistant", {
    method: "POST",
    body: { message },
    token,
  });
}
