import { describe, expect, it } from "vitest";

import { buildChatRequest, type ChatMessage } from "@/lib/chat";

describe("buildChatRequest", () => {
  it("sends the earlier turns with the new message", () => {
    const history: ChatMessage[] = [
      { role: "user", content: "Which milk do you sell?" },
      { role: "assistant", content: "Fresh cow milk." },
    ];
    expect(buildChatRequest(history, "  And curd?  ")).toEqual({
      message: "And curd?",
      history,
    });
  });

  it("keeps only the 20 most recent turns, the most the server accepts", () => {
    const history: ChatMessage[] = Array.from({ length: 25 }, (_, index) => ({
      role: index % 2 === 0 ? "user" : "assistant",
      content: `turn ${index}`,
    }));
    const request = buildChatRequest(history, "hello");
    expect(request.history).toHaveLength(20);
    expect(request.history[0]?.content).toBe("turn 5");
    expect(request.history[19]?.content).toBe("turn 24");
  });
});
