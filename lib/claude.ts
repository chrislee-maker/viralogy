import Anthropic from "@anthropic-ai/sdk";
import type { ProfileAnalysis, GenerateResponse } from "./types";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

function formatProfileSection(analysis: ProfileAnalysis): string {
  if (!analysis.topVideos.length) return "No data available.";

  return analysis.topVideos
    .map((video, i) => {
      const transcriptPreview = video.transcript
        ? `"${video.transcript.slice(0, 200)}..."`
        : `(no transcript — caption: "${video.caption.slice(0, 120)}")`;

      return [
        `${i + 1}. TRANSCRIPT: ${transcriptPreview}`,
        `   HOOK (first words): "${video.hook}"`,
        `   Views: ${video.views.toLocaleString()} | Likes: ${video.likes.toLocaleString()}`,
        video.hasTranscript ? "   [has audio transcript]" : "   [caption fallback]",
      ].join("\n");
    })
    .join("\n\n");
}

export async function generateHooks(
  userAnalysis: ProfileAnalysis,
  competitorAnalyses: ProfileAnalysis[],
  handle: string,
  description: string,
  contentIdea: string
): Promise<GenerateResponse> {
  const anthropic = getClient();

  const userSection = formatProfileSection(userAnalysis);
  const competitorSection = competitorAnalyses
    .map(
      (comp) =>
        `@${comp.username} — avg ${comp.avgViews.toLocaleString()} views:\n${formatProfileSection(comp)}`
    )
    .join("\n\n---\n\n");

  const ideaLine = contentIdea.trim()
    ? `CONTENT IDEA: "${contentIdea}"`
    : 'CONTENT IDEA: No specific idea — generate based on best-performing spoken hooks in the niche';

  const prompt = `You are an Instagram Reels strategist. Your job is to generate hooks for a creator by studying what's already going viral in their niche.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATOR CONTEXT (for voice & niche only)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@${handle} — ${description}

Use their top reels ONLY to understand:
- Their niche and audience
- Their natural speaking voice and tone
- The vocabulary and style that fits them

Their top reels:
${userSection}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VIRAL HOOK BANK (source for all hooks)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
These are the proven viral hooks from competitors in the same niche. Every hook you generate must be directly inspired by a pattern from this data.

${competitorSection}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${ideaLine}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Generate 6-8 SPOKEN hooks for @${handle} by doing this:
1. Find the strongest hook patterns from the competitor data above
2. Rewrite each pattern in @${handle}'s voice, for their specific product/niche
3. Each hook must be traceable to a real competitor transcript

Respond ONLY with valid JSON (no markdown, no backticks):
{
  "idea_analysis": "one sentence on why this idea has potential",
  "hooks": [{
    "text": "the spoken hook — first words in the reel, in @${handle}'s voice",
    "inspiration": "the competitor handle this pattern came from",
    "inspiration_post": "the actual words that competitor said in their viral reel",
    "pattern": "name of the hook pattern + that competitor's view count",
    "insight": "why this pattern works and why it fits @${handle}'s niche"
  }]
}

Rules:
- Hooks are SPOKEN words, not captions — casual, natural when said to a camera
- Every hook must be adapted from a competitor pattern, not invented from scratch
- Use @${handle}'s voice and niche, but competitor-proven structure
- Each hook uses a different pattern from the competitor data
- Be specific — reference the actual product, niche, and audience`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }

  // Strip any markdown code fences
  const raw = content.text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  return JSON.parse(raw) as GenerateResponse;
}
