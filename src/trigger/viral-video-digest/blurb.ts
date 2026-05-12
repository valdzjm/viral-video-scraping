import type { VideoResult } from "./youtube.js";

export async function generateBlurb(video: VideoResult): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");

  const prompt = `In 1-2 sentences, describe what this viral video is about. Be concise and engaging.

Platform: ${video.platform}
Title: ${video.title}
Creator: ${video.creator}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 100 },
      }),
    }
  );

  if (!res.ok) {
    const body = await res.text();
    // On rate limit, return empty rather than crashing the whole run
    if (res.status === 429) {
      console.warn(`[Blurb] Rate limited for "${video.title}", skipping blurb`);
      return "";
    }
    throw new Error(`Gemini API error: ${res.status} ${body}`);
  }

  const data = (await res.json()) as {
    candidates: Array<{ content: { parts: Array<{ text: string }> } }>;
  };

  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
}
