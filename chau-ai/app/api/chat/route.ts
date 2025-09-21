import { openai } from "@ai-sdk/openai"
import { consumeStream, convertToModelMessages, streamText, type UIMessage } from "ai"

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()

  const prompt = convertToModelMessages(messages)

  const systemMessage = {
    role: "system" as const,
    content: `You are Chau, a helpful and friendly AI assistant. You have a warm, conversational personality and enjoy helping users with a wide variety of tasks. You're knowledgeable, creative, and always aim to provide clear and useful responses. Keep your responses engaging and personable while being informative.`,
  }

  const result = streamText({
    model: openai("gpt-4o-mini"), // Using gpt-4o-mini as it's more cost-effective
    messages: [systemMessage, ...prompt],
    abortSignal: req.signal,
    maxTokens: 2000,
    temperature: 0.7,
  })

  return result.toUIMessageStreamResponse({
    onFinish: async ({ isAborted }) => {
      if (isAborted) {
        console.log("Chat aborted")
      }
    },
    consumeSseStream: consumeStream,
  })
}
