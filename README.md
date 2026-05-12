# Viral Video Digest

A daily automation that scans YouTube, TikTok, and Facebook for viral videos in the Philippines (1M+ views) and sends a formatted digest to Telegram every day at 1 PM Manila time.

Built with [Trigger.dev](https://trigger.dev) and TypeScript.

## What it does

- Scans **YouTube** trending videos in the Philippines using the YouTube Data API v3 — filters for 1M+ views
- Scans **TikTok** and **Facebook** via Tavily web search for viral Philippine content
- Sends a formatted digest to a **Telegram** channel/group with video titles, creators, view counts, and links
- Runs automatically every day at **1 PM Manila time (PHT, UTC+8)**

## Tech Stack

- [Trigger.dev](https://trigger.dev) — scheduled task runner (cloud)
- [YouTube Data API v3](https://developers.google.com/youtube/v3) — trending videos by region
- [Tavily API](https://tavily.com) — web search for TikTok and Facebook viral videos
- [Telegram Bot API](https://core.telegram.org/bots/api) — digest delivery

## Project Structure

```
src/trigger/viral-video-digest/
  index.ts        # Main scheduled task (runs daily at 5 AM UTC / 1 PM PHT)
  youtube.ts      # YouTube Data API v3 scanner
  tiktok.ts       # TikTok scanner via Tavily web search
  facebook.ts     # Facebook scanner via Tavily web search
  telegram.ts     # Telegram digest formatter and sender
  test-telegram.ts # Standalone test task (no API calls to other platforms)
```

## Environment Variables

Create a `.env` file in the project root with the following keys:

```
YOUTUBE_API_KEY=       # Google Cloud Console → YouTube Data API v3
TAVILY_API_KEY=        # tavily.com → API Keys
TELEGRAM_BOT_TOKEN=    # Telegram @BotFather → /newbot
TELEGRAM_CHAT_ID=      # Your chat or group ID (use /getUpdates to find it)
```

### Getting your Telegram Chat ID

1. Create a bot via [@BotFather](https://t.me/BotFather) — copy the token
2. Send any message to your bot (opens the chat)
3. Visit `https://api.telegram.org/bot{YOUR_TOKEN}/getUpdates` in your browser
4. Copy the `chat.id` value from the JSON response

## Local Development

```bash
npm install
npx trigger.dev@latest dev
```

Then trigger a test run from the [Trigger.dev dashboard](https://cloud.trigger.dev).

## Deploying to Production

All environment variables must be added to your Trigger.dev project dashboard under **Environment Variables** before deploying.

```bash
npx trigger.dev@latest deploy
```

After deploying, confirm the `viral-video-digest` schedule appears in the **Schedules** tab of your Trigger.dev project.

## Schedule

| Time Zone | Time |
|-----------|------|
| Manila (PHT, UTC+8) | 1:00 PM daily |
| UTC | 5:00 AM daily |

Cron: `0 5 * * *`
