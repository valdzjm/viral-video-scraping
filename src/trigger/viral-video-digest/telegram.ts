import type { VideoResult } from "./youtube.js";

function formatViewCount(n: number): string {
  if (n === 0) return "N/A";
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  return `${(n / 1_000).toFixed(0)}K`;
}

function buildSection(
  emoji: string,
  label: string,
  videos: VideoResult[],
  showViews: boolean
): string {
  if (videos.length === 0) return "";

  const lines = [`${emoji} <b>${label} (${videos.length} video${videos.length > 1 ? "s" : ""})</b>`];

  videos.forEach((v, i) => {
    lines.push("");
    lines.push(`${i + 1}. <b>${escapeHtml(v.title)}</b>`);
    const meta = showViews
      ? `👤 ${escapeHtml(v.creator)} | 👁 ${formatViewCount(v.viewCount)} views`
      : `👤 ${escapeHtml(v.creator)}`;
    lines.push(`   ${meta}`);
    if (v.blurb) lines.push(`   💡 ${escapeHtml(v.blurb)}`);
    lines.push(`   🔗 ${v.url}`);
  });

  return lines.join("\n");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendMessage(token: string, chatId: string, text: string): Promise<void> {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
  });
  if (!res.ok) throw new Error(`Telegram send error: ${res.status} ${await res.text()}`);
}

export async function sendTelegramDigest(
  videos: VideoResult[],
  date: string
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  if (!chatId) throw new Error("TELEGRAM_CHAT_ID is not set");

  const youtube = videos.filter((v) => v.platform === "YouTube");
  const tiktok = videos.filter((v) => v.platform === "TikTok");
  const facebook = videos.filter((v) => v.platform === "Facebook");

  const sections = [
    buildSection("📺", "YOUTUBE", youtube, true),
    buildSection("📱", "TIKTOK", tiktok, true),
    buildSection("📘", "FACEBOOK", facebook, false),
  ].filter(Boolean);

  if (sections.length === 0) {
    await sendMessage(token, chatId, `🎬 <b>Viral Video Digest</b> — ${date}\n\nNo viral videos found today.`);
    return;
  }

  const header = `🎬 <b>Viral Video Digest</b> — ${date}\n`;
  const footer = `\n---\n🤖 Powered by Trigger.dev`;
  const body = sections.join("\n\n");
  const full = `${header}\n${body}${footer}`;

  // Telegram message limit is 4096 chars — split if needed
  if (full.length <= 4096) {
    await sendMessage(token, chatId, full);
    return;
  }

  // Send header first, then one section per message
  await sendMessage(token, chatId, header);
  for (const section of sections) {
    await sendMessage(token, chatId, section);
  }
  await sendMessage(token, chatId, footer);
}
