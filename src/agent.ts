import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

import { complete } from "./llm.js";
import { createVueHelloWorldApp } from "./skills/createVueHelloWorldApp.js";
import type { ReActStep, ToolResult } from "./types.js";

const SYSTEM_PROMPT = `You are a minimal coding agent using ReAct.
Return ONLY valid JSON with this shape:
{
  "thought": "short reasoning",
  "action": "list_files|read_file|write_file|create_vue_hello_world_app|final",
  "actionInput": { ... }
}
Rules:
- Use one action per step.
- Keep thoughts concise.
- If task is complete, use action=final and put the final user-facing answer in actionInput.message.
- write_file input requires: { "path": "...", "content": "..." }
- read_file input requires: { "path": "..." }
- list_files input optional: { "path": "." }
- create_vue_hello_world_app input requires: { "targetDir": "..." }
`;

function safeJsonParse(raw: string): ReActStep {
  const trimmed = raw.trim();
  const candidate = trimmed.startsWith("```")
    ? trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")
    : trimmed;

  const parsed = JSON.parse(candidate) as ReActStep;
  if (!parsed.action || !parsed.thought) {
    throw new Error("Model output missing required fields.");
  }
  return parsed;
}

async function runTool(step: ReActStep, workspaceRoot: string): Promise<ToolResult> {
  try {
    switch (step.action) {
      case "list_files": {
        const relPath = String(step.actionInput?.path ?? ".");
        const target = path.resolve(workspaceRoot, relPath);
        const entries = await readdir(target, { withFileTypes: true });
        const output = entries.map((entry) => `${entry.name}${entry.isDirectory() ? "/" : ""}`).join("\n");
        return { ok: true, output: output || "(empty directory)" };
      }

      case "read_file": {
        const relPath = String(step.actionInput?.path ?? "");
        if (!relPath) {
          return { ok: false, output: "Missing path for read_file." };
        }
        const target = path.resolve(workspaceRoot, relPath);
        const content = await readFile(target, "utf8");
        return { ok: true, output: content };
      }

      case "write_file": {
        const relPath = String(step.actionInput?.path ?? "");
        const content = String(step.actionInput?.content ?? "");
        if (!relPath) {
          return { ok: false, output: "Missing path for write_file." };
        }
        const target = path.resolve(workspaceRoot, relPath);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, content, "utf8");
        return { ok: true, output: `Wrote ${relPath}` };
      }

      case "create_vue_hello_world_app": {
        const targetDir = String(step.actionInput?.targetDir ?? "hello-vue-app");
        const target = path.resolve(workspaceRoot, targetDir);
        const result = await createVueHelloWorldApp(target);
        return { ok: true, output: result };
      }

      case "final":
        return { ok: true, output: String(step.actionInput?.message ?? "Completed.") };

      default:
        return { ok: false, output: `Unknown action: ${String((step as { action: unknown }).action)}` };
    }
  } catch (error) {
    return {
      ok: false,
      output: error instanceof Error ? error.message : "Unknown tool error",
    };
  }
}

export async function runAgent(userGoal: string, workspaceRoot: string): Promise<string> {
  const messages: ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: userGoal },
  ];

  for (let i = 0; i < 12; i += 1) {
    const raw = await complete(messages);
    let step: ReActStep;

    try {
      step = safeJsonParse(raw);
    } catch (error) {
      messages.push({
        role: "assistant",
        content: raw,
      });
      messages.push({
        role: "user",
        content: `Your last response was not valid JSON. Error: ${
          error instanceof Error ? error.message : "parse error"
        }`,
      });
      continue;
    }

    if (step.action === "final") {
      return String(step.actionInput?.message ?? "Completed.");
    }

    const observation = await runTool(step, workspaceRoot);

    messages.push({ role: "assistant", content: JSON.stringify(step) });
    messages.push({
      role: "user",
      content: `Observation: ${JSON.stringify(observation)}`,
    });
  }

  throw new Error("Agent stopped after max steps without final answer.");
}
