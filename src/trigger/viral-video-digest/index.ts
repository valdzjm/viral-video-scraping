import { schedules } from "@trigger.dev/sdk/v3";
import { scanYouTube, type VideoResult } from "./youtube.js";
import { scanTikTok } from "./tiktok.js";
import { scanFacebook } from "./facebook.js";
import { sendTelegramDigest } from "./telegram.js";

export const viralVideoDigest = schedules.task({
  id: "viral-video-digest",
  // 1 PM Manila time (UTC+8) = 5 AM UTC
  cron: "0 5 * * *",
  run: async () => {
    console.log("[viral-video-digest] Starting daily scan...");

    const date = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Asia/Manila",
    });

    const allVideos: VideoResult[] = [];

    const results = await Promise.allSettled([
      scanYouTube(),
      scanTikTok(),
      scanFacebook(),
    ]);

    const [youtubeResult, tiktokResult, facebookResult] = results;

    if (youtubeResult.status === "fulfilled") {
      console.log(`[YouTube] Found ${youtubeResult.value.length} viral videos`);
      allVideos.push(...youtubeResult.value);
    } else {
      console.error("[YouTube] Scan failed:", youtubeResult.reason);
    }

    if (tiktokResult.status === "fulfilled") {
      console.log(`[TikTok] Found ${tiktokResult.value.length} viral videos`);
      allVideos.push(...tiktokResult.value);
    } else {
      console.error("[TikTok] Scan failed:", tiktokResult.reason);
    }

    if (facebookResult.status === "fulfilled") {
      console.log(`[Facebook] Found ${facebookResult.value.length} results`);
      allVideos.push(...facebookResult.value);
    } else {
      console.error("[Facebook] Scan failed:", facebookResult.reason);
    }

    console.log(`[viral-video-digest] Total videos collected: ${allVideos.length}`);

    await sendTelegramDigest(allVideos, date);

    console.log("[viral-video-digest] Digest sent successfully.");
    return { videosFound: allVideos.length };
  },
});
