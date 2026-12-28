import { site } from "@/lib/site";

export type ChatMessage = { role: "user" | "assistant"; content: string };

// Limits the Spring Boot endpoint enforces (ChatRequest / ChatTurn).
export const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 20;
const MAX_TURN_LENGTH = 2000;

export class ChatError extends Error {}

/** The body for POST /api/chat: the new message plus the most recent earlier turns. */
export function buildChatRequest(history: ChatMessage[], message: string) {
  return {
    message: message.trim().slice(0, MAX_MESSAGE_LENGTH),
    history: history
      .slice(-MAX_HISTORY_TURNS)
      .map((turn) => ({ role: turn.role, content: turn.content.slice(0, MAX_TURN_LENGTH) })),
  };
}

function readReply(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("data" in body)) return null;
  const data = body.data;
  if (typeof data !== "object" || data === null || !("reply" in data)) return null;
  return typeof data.reply === "string" && data.reply.trim() ? data.reply : null;
}

function readMessage(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("message" in body)) return null;
  return typeof body.message === "string" && body.message ? body.message : null;
}

/** Asks the Spring Boot + Ollama assistant. A local model can take a while, so there is no time limit. */
export async function askAssistant(history: ChatMessage[], message: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${site.chatApiUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildChatRequest(history, message)),
    });
  } catch {
    throw new ChatError(
      "The assistant is offline right now. Please try again later or use the Contact page.",
    );
  }
  const body: unknown = await response.json().catch(() => null);
  const reply = response.ok ? readReply(body) : null;
  if (!reply) {
    throw new ChatError(
      readMessage(body) ?? "The assistant could not answer just now. Please try again.",
    );
  }
  return reply;
}
