"use client";

import Link from "next/link";
import { useState } from "react";
import { Bot, Loader2, Send, User } from "lucide-react";

import ListingCard from "@/components/shared/ListingCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { askAssistant, fetchAssistantStatus } from "@/lib/api/assistant";
import { getErrorMessage } from "@/lib/api-client";
import { getTokenFromClient } from "@/lib/auth-client";
import { useAsyncData } from "@/lib/use-async-data";
import type { Listing } from "@/types";

type Turn = {
  id: number;
  question: string;
  /** Null until the backend answers; an error is kept separately. */
  answer: string | null;
  listings: Listing[];
  error: string | null;
};

const SUGGESTIONS = [
  "What phones are for sale under 20,000 taka?",
  "Show me furniture in good condition",
  "What is the cheapest laptop listed right now?",
];

export default function AssistantChat() {
  // The server says up front whether it has a Gemini key, so nobody has to
  // type a question to find out that the assistant is switched off.
  const status = useAsyncData("assistant-status", fetchAssistantStatus);
  const unavailable = status.data?.available === false;

  const [turns, setTurns] = useState<Turn[]>([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  async function ask(text: string) {
    const trimmed = text.trim();

    if (trimmed.length < 3) return;

    const id = Date.now();

    setTurns((current) => [
      ...current,
      { id, question: trimmed, answer: null, listings: [], error: null },
    ]);

    setQuestion("");
    setAsking(true);

    try {
      // The assistant reads real listings on the backend, so the answer and
      // any recommended items come from there -- never made up here.
      const token = await getTokenFromClient();
      const reply = await askAssistant(trimmed, token);

      setTurns((current) =>
        current.map((turn) =>
          turn.id === id
            ? {
                ...turn,
                answer:
                  reply.answer?.trim() ||
                  "The assistant did not return an answer for that question.",
                listings: reply.referencedListings ?? [],
              }
            : turn
        )
      );
    } catch (error) {
      setTurns((current) =>
        current.map((turn) =>
          turn.id === id
            ? { ...turn, error: getErrorMessage(error) }
            : turn
        )
      );
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="space-y-6">
      {unavailable ? (
        <p
          role="status"
          className="rounded-xl border border-border bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200"
        >
          The assistant is switched off on this server, so questions will not be
          answered right now. You can still browse and search the listings.
        </p>
      ) : null}

      {turns.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 py-8 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20">
              <Bot className="size-6" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-foreground">
                Ask about anything on Bechedaw
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The assistant answers using listings that are actually for sale
                right now.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="outline"
                  size="sm"
                  disabled={asking || unavailable}
                  onClick={() => ask(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-6">
          {turns.map((turn) => (
            <li key={turn.id} className="space-y-3">
              <div className="flex justify-end">
                <div className="flex max-w-[85%] items-start gap-2 rounded-xl rounded-tr-sm bg-primary px-4 py-3 text-sm text-primary-foreground">
                  <span>{turn.question}</span>
                  <User className="mt-0.5 size-4 shrink-0 opacity-80" />
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20">
                  <Bot className="size-4" />
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  {turn.error ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-foreground dark:bg-destructive/10"
                    >
                      <p className="font-medium text-destructive">
                        The assistant could not answer
                      </p>
                      <p className="mt-1 text-muted-foreground">{turn.error}</p>
                    </div>
                  ) : turn.answer === null ? (
                    <p className="flex items-center gap-2 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      Looking through the listings...
                    </p>
                  ) : (
                    <p className="rounded-xl rounded-tl-sm bg-muted px-4 py-3 text-sm whitespace-pre-line text-foreground">
                      {turn.answer}
                    </p>
                  )}

                  {turn.listings.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {turn.listings.map((listing) => (
                        <ListingCard key={listing._id} listing={listing} />
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
        className="sticky bottom-4 flex gap-2 rounded-xl border border-border bg-card p-2 shadow-sm"
      >
        <Input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about listings, prices or categories..."
          aria-label="Ask the Bechedaw assistant"
          disabled={asking || unavailable}
          className="border-0 text-foreground shadow-none focus-visible:ring-0"
        />

        <Button
          type="submit"
          disabled={asking || unavailable || question.trim().length < 3}
        >
          {asking ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          <span className="sr-only sm:not-sr-only">Ask</span>
        </Button>
      </form>

      <p className="text-center text-xs text-muted-foreground">
        Answers come from the Bechedaw server using real listing data. If
        something looks wrong,{" "}
        <Link href="/listings" className="text-primary hover:underline">
          browse the listings
        </Link>{" "}
        yourself.
      </p>
    </div>
  );
}
