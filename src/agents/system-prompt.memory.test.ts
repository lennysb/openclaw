import { afterEach, describe, expect, it } from "vitest";
import { clearMemoryPluginState, registerMemoryPromptSection } from "../plugins/memory-state.js";
import { buildAgentSystemPrompt } from "./system-prompt.js";

describe("buildAgentSystemPrompt memory guidance", () => {
  afterEach(() => {
    clearMemoryPluginState();
  });

  it("can suppress base memory guidance so context engines own memory prompt assembly", () => {
    registerMemoryPromptSection(() => ["## Memory Recall", "Use memory carefully.", ""]);

    const promptWithMemory = buildAgentSystemPrompt({
      workspaceDir: "/tmp/openclaw",
    });
    const promptWithoutMemory = buildAgentSystemPrompt({
      workspaceDir: "/tmp/openclaw",
      includeMemorySection: false,
    });

    expect(promptWithMemory).toContain("## Memory Recall");
    expect(promptWithoutMemory).not.toContain("## Memory Recall");
  });

  it("passes agent and session context to memory prompt builders", () => {
    registerMemoryPromptSection(({ agentId, sessionKey }) => [
      "## Memory Recall",
      `agent=${agentId ?? "missing"}`,
      `session=${sessionKey ?? "missing"}`,
      "",
    ]);

    const prompt = buildAgentSystemPrompt({
      workspaceDir: "/tmp/openclaw",
      runtimeInfo: {
        agentId: "main",
        sessionKey: "agent:main:discord:channel:123",
      },
    });

    expect(prompt).toContain("agent=main");
    expect(prompt).toContain("session=agent:main:discord:channel:123");
  });
});
