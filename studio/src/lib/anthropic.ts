import Anthropic from "@anthropic-ai/sdk"
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompts"
import { extractJson } from "./parseJson"
import type { Course, StudioInput } from "../types"

const MODEL = "claude-sonnet-4-6"
const MAX_TOKENS = 4096

export async function generateCourse(
  input: StudioInput,
  apiKey: string,
): Promise<Course> {
  const client = new Anthropic({
    apiKey,
    dangerouslyAllowBrowser: true,
  })

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: [
      {
        type: "text",
        text: SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: buildUserPrompt(input) }],
  })

  const text = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n")

  return extractJson(text) as Course
}
