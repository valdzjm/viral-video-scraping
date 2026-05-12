import type { VideoResult } from "./youtube.js";

export async function scanFacebook(): Promise<VideoResult[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) throw new Error("TAVILY_API_KEY is not set");

  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query: "viral Facebook video Philippines trending today million views",
      include_domains: ["facebook.com"],
      max_results: 5,
      search_depth: "basic",
    }),
  });

  if (!res.ok) throw new Error(`Facebook Tavily error: ${res.status} ${await res.text()}`);

  const data = (await res.json()) as {
    results: Array<{ url: string; title: string; content?: string }>;
  };

  const results: VideoResult[] = [];

  for (const item of data.results ?? []) {
    if (
      !item.url.includes("facebook.com/watch") &&
      !item.url.includes("fb.watch") &&
      !item.url.includes("facebook.com/reel") &&
      !item.url.includes("facebook.com/video")
    ) {
      continue;
    }

    results.push({
      platform: "Facebook",
      title: item.title || "Facebook Video",
      creator: "Facebook",
      viewCount: 0,
      url: item.url,
    });
  }

  return results;
}
