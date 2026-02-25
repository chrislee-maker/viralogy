const APIFY_BASE = "https://api.apify.com/v2";

interface ApifyReelItem {
  videoUrl?: string;
  transcript?: string;
  caption?: string;
  likesCount?: number;
  commentsCount?: number;
  videoViewCount?: number;
  videoPlayCount?: number;
  url?: string;
  hashtags?: string[];
  musicInfo?: {
    artist_name?: string;
    song_name?: string;
  } | null;
  ownerUsername?: string;
}

export interface RawPost {
  videoUrl: string | null;
  transcript: string;
  caption: string;
  likes: number;
  comments: number;
  views: number;
  url: string;
  hashtags: string[];
  musicTitle: string | null;
}

export async function scrapeInstagramProfile(username: string): Promise<RawPost[]> {
  const token = process.env.APIFY_API_TOKEN;
  if (!token) throw new Error("APIFY_API_TOKEN is not set");

  // Start the run
  const startRes = await fetch(
    `${APIFY_BASE}/acts/apify~instagram-reel-scraper/runs?token=${token}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: [username],
        resultsLimit: 27,
      }),
    }
  );

  if (!startRes.ok) {
    const text = await startRes.text();
    throw new Error(`Apify start failed for @${username}: ${startRes.status} ${text}`);
  }

  const startData = await startRes.json();
  const runId: string = startData.data.id;
  const defaultDatasetId: string = startData.data.defaultDatasetId;

  // Poll until SUCCEEDED
  let attempts = 0;
  const maxAttempts = 60;

  while (attempts < maxAttempts) {
    await sleep(3000);
    attempts++;

    const statusRes = await fetch(
      `${APIFY_BASE}/actor-runs/${runId}?token=${token}`
    );

    if (!statusRes.ok) continue;

    const { data: status } = await statusRes.json();

    if (status.status === "SUCCEEDED") {
      break;
    } else if (status.status === "FAILED" || status.status === "ABORTED") {
      throw new Error(`Apify run ${status.status} for @${username}`);
    }
  }

  if (attempts >= maxAttempts) {
    throw new Error(`Apify timed out for @${username} after ${maxAttempts * 3}s`);
  }

  // Fetch results via the run's defaultDatasetId
  const resultsRes = await fetch(
    `${APIFY_BASE}/datasets/${defaultDatasetId}/items?token=${token}&clean=true`
  );

  if (!resultsRes.ok) {
    throw new Error(`Apify results fetch failed for @${username}: ${resultsRes.status}`);
  }

  const items: ApifyReelItem[] = await resultsRes.json();

  return items.map((item) => ({
    videoUrl: item.videoUrl ?? null,
    transcript: item.transcript ?? "",
    caption: item.caption ?? "",
    likes: item.likesCount ?? 0,
    comments: item.commentsCount ?? 0,
    views: item.videoViewCount ?? item.videoPlayCount ?? 0,
    url: item.url ?? "",
    hashtags: item.hashtags ?? [],
    musicTitle: item.musicInfo?.song_name
      ? `${item.musicInfo.song_name}${item.musicInfo.artist_name ? ` - ${item.musicInfo.artist_name}` : ""}`
      : null,
  }));
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
