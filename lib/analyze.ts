import type { RawPost } from "./apify";
import { transcribeVideo } from "./transcribe";
import type { AnalyzedPost, ProfileAnalysis } from "./types";

function extractHook(transcript: string, caption: string): string {
  const source = transcript.trim() || caption.trim();
  if (!source) return "";

  const sentences = source.match(/[^.!?]+[.!?]+/g) ?? [source];
  return sentences.slice(0, 2).join(" ").trim();
}

function extractCaptionHook(caption: string): string {
  if (!caption) return "";
  return caption.split("\n")[0].slice(0, 150);
}

export async function analyzeProfile(
  username: string,
  rawPosts: RawPost[]
): Promise<ProfileAnalysis> {
  // Sort by views descending, keep top 5 video posts
  const videoPosts = rawPosts
    .filter((p) => p.videoUrl)
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  const analyzedPosts: AnalyzedPost[] = [];

  for (const post of videoPosts) {
    let transcript = post.transcript.trim();
    let hasTranscript = transcript.length > 5;

    // If the reel scraper didn't return a transcript, try Whisper as fallback
    if (!hasTranscript && post.videoUrl) {
      try {
        const raw = await transcribeVideo(post.videoUrl);
        if (raw && raw.trim().length > 5) {
          transcript = raw.trim();
          hasTranscript = true;
        }
      } catch {
        // Whisper fallback failed — use caption
      }
    }

    const hook = hasTranscript
      ? extractHook(transcript, post.caption)
      : extractCaptionHook(post.caption);

    analyzedPosts.push({
      transcript: hasTranscript ? transcript : "",
      hook,
      caption: post.caption,
      views: post.views,
      likes: post.likes,
      comments: post.comments,
      url: post.url,
      hashtags: post.hashtags,
      musicTitle: post.musicTitle,
      hasTranscript,
    });
  }

  const avgViews =
    analyzedPosts.length > 0
      ? Math.round(
          analyzedPosts.reduce((sum, p) => sum + p.views, 0) / analyzedPosts.length
        )
      : 0;

  return {
    username,
    topVideos: analyzedPosts,
    avgViews,
  };
}
