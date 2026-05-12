import { task } from "@trigger.dev/sdk/v3";
import { sendTelegramDigest } from "./telegram.js";
import type { VideoResult } from "./youtube.js";

export const testTelegram = task({
  id: "test-telegram",
  run: async () => {
    const dummyVideos: VideoResult[] = [
      {
        platform: "YouTube",
        title: "Test Video — Telegram connection check",
        creator: "Test Channel",
        viewCount: 1_500_000,
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        blurb: "This is a test message confirming your Telegram bot is connected correctly.",
      },
    ];

    await sendTelegramDigest(dummyVideos, "Test Run");
    return { success: true };
  },
});
