import { NextResponse } from "next/server";
import { buildAstrologySummaryPrompt } from "@/lib/prompts";

function getProviderErrorMessage(payload: string, status: number) {
  try {
    const parsed = JSON.parse(payload);
    const providerError = parsed.error;
    const message =
      typeof providerError === "string"
        ? providerError
        : providerError?.message || parsed.message;

    if (message) return message;
  } catch {
    // Use the raw response when the provider did not return JSON.
  }

  return payload || `The AI service returned an error (${status}).`;
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.NVIDIA_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "NVIDIA API key is missing in server environment." },
        { status: 500 },
      );
    }

    const { chartData } = await req.json();

    if (!chartData) {
      return NextResponse.json(
        { error: "No chart data provided." },
        { status: 400 },
      );
    }

    const model = process.env.NVIDIA_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b";

    const response = await fetch(
      "https://integrate.api.nvidia.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: `You are an expert Vedic astrologer who writes concise, easy-to-understand summaries in English. Reply only in English.`,
            },
            {
              role: "user",
              content: buildAstrologySummaryPrompt(chartData),
            },
          ],
          temperature: 0.7,
          max_tokens: 1500,
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      const message =
        response.status === 429
          ? "Free API rate limit reached. Please wait a moment and try again."
          : getProviderErrorMessage(errorText, response.status);

      return NextResponse.json(
        { error: message },
        { status: response.status },
      );
    }

    const data = await response.json();
    const summary =
      data.choices?.[0]?.message?.content || "No summary generated.";

    return NextResponse.json({ summary });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message
            ? error.message
            : "Failed to generate summary.",
      },
      { status: 500 },
    );
  }
}