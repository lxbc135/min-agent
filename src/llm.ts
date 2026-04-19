import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

export type LlmProvider = "openrouter" | "openai";

interface LlmConfig {
  provider: LlmProvider;
  model: string;
  client: OpenAI;
}

function makeClient(): LlmConfig {
  const provider = (process.env.LLM_PROVIDER ?? "openrouter") as LlmProvider;

  if (provider === "openrouter") {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error("Missing OPENROUTER_API_KEY for OpenRouter provider.");
    }

    const model = process.env.OPENROUTER_MODEL ?? "anthropic/claude-sonnet-4.5";
    const baseURL = process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";

    const client = new OpenAI({
      apiKey,
      baseURL,
      defaultHeaders: {
        ...(process.env.OPENROUTER_HTTP_REFERER
          ? { "HTTP-Referer": process.env.OPENROUTER_HTTP_REFERER }
          : {}),
        ...(process.env.OPENROUTER_APP_TITLE
          ? { "X-Title": process.env.OPENROUTER_APP_TITLE }
          : {}),
      },
    });

    return { provider, model, client };
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (!openAiKey) {
    throw new Error("Missing OPENAI_API_KEY for OpenAI provider.");
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";
  return {
    provider,
    model,
    client: new OpenAI({ apiKey: openAiKey }),
  };
}

export async function complete(messages: ChatCompletionMessageParam[]): Promise<string> {
  const { client, model } = makeClient();

  const completion = await client.chat.completions.create({
    model,
    messages,
    temperature: 0,
  });

  return completion.choices[0]?.message?.content ?? "";
}
