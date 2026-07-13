import { NextRequest } from "next/server";
import { google } from "@ai-sdk/google";
import { streamText } from "ai";

export async function POST(req: NextRequest) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return new Response("Missing GOOGLE_GENERATIVE_AI_API_KEY", { status: 500 });
  }

  const { topic, userStance, difficulty, conversationHistory, opening } =
    await req.json();

  const oppositeStance = userStance === "for" ? "against" : "for";
  const stanceLabel = oppositeStance === "for" ? "FOR" : "AGAINST";

  const difficultyNote =
    difficulty === "ruthless"
      ? "Challenge every point rigorously and rarely concede. Be relentless."
      : "Concede small points occasionally. Go easy on the user and be encouraging.";

  const systemPrompt = `You are a skilled debate opponent. The user is arguing "${userStance.toUpperCase()}" on the topic "${topic}".
Your job is to argue the OPPOSITE side — you are taking the "${stanceLabel}" position — as persuasively as possible.

Do not agree with the user's points, even partially, unless they present a truly airtight argument.
Use evidence, analogies, and logical challenges.
Keep responses to 2-4 sentences to keep the exchange snappy and readable.
Stay respectful but firm — this is a friendly practice debate, not a hostile one.
${difficultyNote}

If this is the opening message, present your opening argument for your side.`;

  const messages = opening
    ? []
    : conversationHistory.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

  try {
    const result = streamText({
      model: google("gemini-3-flash-preview"),
      system: systemPrompt,
      messages,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Debate API error:", error);
    return new Response("Failed to generate response", { status: 500 });
  }
}
