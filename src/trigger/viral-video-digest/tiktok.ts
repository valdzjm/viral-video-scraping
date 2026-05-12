import type { VideoResult } from "./youtube.js";

export async function scanTikTok(): Promise<VideoResult[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) throw new Error("TAVILY_API_KEY is not set");

  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query: "viral TikTok video Philippines trending today million views",
      include_domains: ["tiktok.com"],
      max_results: 8,
      search_depth: "basic",
    }),
  });

  if (!res.ok) throw new Error(`TikTok Tavily error: ${res.status} ${await res.text()}`);

  const data = (await res.json()) as {
    results: Array<{ url: string; title: string; content?: string }>;
  };

  const results: VideoResult[] = [];

  for (const item of data.results ?? []) {
    if (!item.url.includes("tiktok.com/@") && !item.url.includes("tiktok.com/v/")) {
      continue;
    }

    results.push({
      platform: "TikTok",
      title: item.title || "TikTok Video",
      creator: extractTikTokCreator(item.url),
      viewCount: 0,
      url: item.url,
    });
  }

  return results;
}

function extractTikTokCreator(url: string): string {
  const match = url.match(/tiktok\.com\/@([^/]+)/);
  return match ? `@${match[1]}` : "@TikTok";
}
