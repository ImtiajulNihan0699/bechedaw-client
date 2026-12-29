"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, RotateCcw, Send, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MAX_MESSAGE_LENGTH } from "@/lib/ai/chat-request";

/**
 * The floating Bechedaw Assistant.
 *
 * The conversation lives in this component's state and nowhere else: no
 * localStorage, no database, no cookie. Closing the panel keeps it for the
 * visit; reloading the page starts over, which is the intended behaviour.
 *
 * Gemini is never called from here. Every message goes to /api/chat, which
 * holds the key and does the listing lookup on the server.
 */

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

const EXAMPLE_PROMPTS = [
  "What is for sale right now?",
  "How do I become a seller?",
  "How does payment work?",
];

const WELCOME =
  "Hello! I am the Bechedaw Assistant. Ask me how buying or selling works, or what is listed on the marketplace right now.";

/** Assistant replies are plain text, rendered as text. No HTML is ever parsed. */
function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser ? (
        <span
          aria-hidden
          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20"
        >
          <Bot className="size-4" />
        </span>
      ) : null}

      <div
        className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted text-foreground"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The message that failed, so "Try again" can resend exactly it. */
  const [retryText, setRetryText] = useState<string | null>(null);

  /**
   * Message keys. A counter rather than Date.now(), because the React
   * Compiler's purity rule rejects an impure call in the component body.
   */
  const nextId = useRef(1);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const container = scrollRef.current;

    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, sending, error]);

  // Put the cursor in the box when the panel opens.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(text: string) {
    const question = text.trim();

    if (question.length === 0 || sending) return;

    const asked: Message = {
      id: nextId.current++,
      role: "user",
      content: question,
    };

    // The history sent is what is on screen, before this question is added.
    const history = messages.map(({ role, content }) => ({ role, content }));

    setMessages((current) => [...current, asked]);
    setInput("");
    setError(null);
    setRetryText(null);
    setSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, history }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        answer?: string;
        message?: string;
      };

      // Held in a const so it stays a string inside the updater below.
      const answer = payload.answer;

      if (!response.ok || !answer) {
        throw new Error(
          payload.message ?? "The assistant could not answer. Please try again."
        );
      }

      setMessages((current) => [
        ...current,
        {
          id: nextId.current++,
          role: "assistant",
          content: answer,
        },
      ]);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The assistant could not answer. Please try again."
      );
      setRetryText(question);
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter starts a new line.
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send(input);
    }
  }

  return (
    <>
      {/* Launcher */}
      <Button
        size="icon-lg"
        aria-label={open ? "Close the Bechedaw Assistant" : "Open the Bechedaw Assistant"}
        aria-expanded={open}
        aria-controls="bechedaw-assistant-panel"
        onClick={() => setOpen((current) => !current)}
        className="fixed bottom-4 right-4 z-50 size-12 rounded-full bg-primary shadow-lg hover:bg-primary/90 sm:bottom-6 sm:right-6"
      >
        {open ? (
          <X className="size-5" />
        ) : (
          <MessageCircle className="size-5" />
        )}
      </Button>

      {open ? (
        <div
          id="bechedaw-assistant-panel"
          role="dialog"
          aria-label="Bechedaw Assistant"
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          className="fixed inset-x-3 bottom-20 z-50 flex max-h-[min(32rem,calc(100dvh-7rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-96"
        >
          <header className="flex items-center gap-2 border-b border-border bg-brand-teal px-4 py-3 text-white">
            <span
              aria-hidden
              className="flex size-8 items-center justify-center rounded-full bg-white/15"
            >
              <Bot className="size-4" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">Bechedaw Assistant</p>
              <p className="text-xs text-white/80">Buy • Sell • Connect</p>
            </div>

            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close the assistant"
              onClick={() => setOpen(false)}
              className="text-white hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" />
            </Button>
          </header>

          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4"
          >
            <MessageBubble
              message={{ id: 0, role: "assistant", content: WELCOME }}
            />

            {messages.length === 0 ? (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Try asking:
                </p>

                {EXAMPLE_PROMPTS.map((prompt) => (
                  <Button
                    key={prompt}
                    variant="outline"
                    size="sm"
                    disabled={sending}
                    onClick={() => void send(prompt)}
                    className="h-auto w-full justify-start whitespace-normal py-1.5 text-left text-xs"
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            ) : null}

            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {sending ? (
              <p
                aria-live="polite"
                className="flex items-center gap-2 text-xs text-muted-foreground"
              >
                <Loader2 className="size-3.5 animate-spin" />
                Thinking...
              </p>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3"
              >
                <p className="text-xs text-destructive">{error}</p>

                {retryText ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const again = retryText;

                      setError(null);
                      setRetryText(null);
                      void send(again);
                    }}
                  >
                    <RotateCcw className="size-3.5" />
                    Try again
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>

          <form
            className="flex items-end gap-2 border-t border-border bg-card px-3 py-3"
            onSubmit={(event) => {
              event.preventDefault();
              void send(input);
            }}
          >
            <label htmlFor="assistant-input" className="sr-only">
              Your question for the Bechedaw Assistant
            </label>

            <Textarea
              id="assistant-input"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={sending}
              placeholder="Ask about listings or how Bechedaw works..."
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              className="max-h-28 min-h-9 resize-none py-2 text-sm text-foreground"
            />

            <Button
              type="submit"
              size="icon"
              aria-label="Send your question"
              disabled={sending || input.trim().length === 0}
            >
              {sending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
            </Button>
          </form>
        </div>
      ) : null}
    </>
  );
}
