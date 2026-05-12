export interface VideoResult {
  platform: "YouTube" | "TikTok" | "Facebook";
  title: string;
  creator: string;
  viewCount: number;
  url: string;
  blurb?: string;
}

export async function scanYouTube(): Promise<VideoResult[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("YOUTUBE_API_KEY is not set");

  const url =
    `https://www.googleapis.com/youtube/v3/videos` +
    `?part=snippet,statistics&chart=mostPopular&regionCode=PH&maxResults=50&key=${apiKey}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube API error: ${res.status} ${await res.text()}`);

  const data = (await res.json()) as {
    items: Array<{
      id: string;
      snippet: { title: string; channelTitle: string };
      statistics: { viewCount: string };
    }>;
  };

  const results: VideoResult[] = [];

  for (const item of data.items ?? []) {
    const viewCount = parseInt(item.statistics.viewCount ?? "0", 10);
    if (viewCount >= 1_000_000) {
      results.push({
        platform: "YouTube",
        title: item.snippet.title,
        creator: item.snippet.channelTitle,
        viewCount,
        url: `https://www.youtube.com/watch?v=${item.id}`,
      });
    }
  }

  return results;
}
