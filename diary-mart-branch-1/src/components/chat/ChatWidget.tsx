import { Link } from "@tanstack/react-router";
import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { askAssistant, ChatError, MAX_MESSAGE_LENGTH, type ChatMessage } from "@/lib/chat";
import { site } from "@/lib/site";

const GREETING = `Hello! I can help with ${site.name} products, prices and availability. What would you like to know?`;

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [open, messages, waiting, error]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || waiting) return;
    const earlier = messages;
    setMessages([...earlier, { role: "user", content: text }]);
    setDraft("");
    setError(null);
    setWaiting(true);
    try {
      const reply = await askAssistant(earlier, text);
      setMessages((current) => [...current, { role: "assistant", content: reply }]);
    } catch (problem) {
      // Take the unanswered question back out so the conversation sent next time stays in step,
      // and return it to the box so nothing the visitor typed is lost.
      setMessages(earlier);
      setDraft(text);
      setError(
        problem instanceof ChatError ? problem.message : "Something went wrong. Please try again.",
      );
    } finally {
      setWaiting(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open chat"
        className="fixed right-4 bottom-4 z-40 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden sm:right-6 sm:bottom-6"
      >
        <MessageCircle className="size-6" aria-hidden="true" />
      </button>
    );
  }

  return (
    <section
      role="dialog"
      aria-label={`${site.name} assistant`}
      className="fixed inset-x-3 bottom-3 z-40 flex max-h-[min(34rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96"
    >
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
        <div className="min-w-0">
          <h2 className="truncate font-display text-base font-semibold">{site.name} assistant</h2>
          <p className="truncate text-xs opacity-80">Ask about products, prices and availability</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close chat"
          className="shrink-0 rounded-full p-1.5 transition-colors hover:bg-primary-foreground/15 focus-visible:ring-3 focus-visible:ring-primary-foreground/60 focus-visible:outline-hidden"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        <Bubble role="assistant" content={GREETING} />
        {messages.map((message, index) => (
          <Bubble key={index} role={message.role} content={message.content} />
        ))}
        {waiting ? (
          <p className="text-sm text-muted-foreground" role="status">
            The assistant is typing…
          </p>
        ) : null}
        {error ? (
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm">
            <p>{error}</p>
            <Link to="/contact" className="mt-1 inline-block font-medium underline underline-offset-2">
              Go to the Contact page
            </Link>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-border p-3">
        <label htmlFor="chat-message" className="sr-only">
          Your message
        </label>
        <input
          id="chat-message"
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Type your question…"
          autoComplete="off"
          className="min-w-0 rounded-full border border-input bg-background px-4 py-2 text-sm focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
        />
        <Button type="submit" size="icon" disabled={waiting || !draft.trim()} aria-label="Send message" className="shrink-0 rounded-full">
          <Send className="size-4" aria-hidden="true" />
        </Button>
      </form>
    </section>
  );
}

function Bubble({ role, content }: ChatMessage) {
  if (role === "user") {
    return (
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm whitespace-pre-wrap text-primary-foreground">
        {content}
      </p>
    );
  }
  return (
    <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-sm bg-muted px-3.5 py-2 text-sm [&_a]:underline [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
