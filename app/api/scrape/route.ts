import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { scrapeInstagramProfile } from "@/lib/apify";
import { analyzeProfile } from "@/lib/analyze";

export const maxDuration = 300; // 5 min Vercel limit

const HANDLE_REGEX = /^[a-zA-Z0-9._]{1,30}$/;

function validateHandle(value: unknown): value is string {
  return typeof value === "string" && HANDLE_REGEX.test(value);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { handle, competitors, description } = body;

  if (!validateHandle(handle)) {
    return NextResponse.json({ error: "Invalid handle" }, { status: 400 });
  }
  if (
    !Array.isArray(competitors) ||
    competitors.length < 2 ||
    competitors.length > 5 ||
    !competitors.every(validateHandle)
  ) {
    return NextResponse.json({ error: "Competitors must be 2–5 valid handles" }, { status: 400 });
  }
  if (typeof description !== "string" || !description.trim() || description.length > 500) {
    return NextResponse.json({ error: "Description must be 1–500 characters" }, { status: 400 });
  }

  const allHandles: string[] = [handle, ...competitors];
  const results = await Promise.allSettled(
    allHandles.map(async (username) => {
      const rawPosts = await scrapeInstagramProfile(username);
      const analysis = await analyzeProfile(username, rawPosts);
      return { username, analysis };
    })
  );

  const userResult = results[0];
  const competitorResults = results.slice(1);

  const userAnalysis =
    userResult.status === "fulfilled" ? userResult.value.analysis : null;

  const competitorAnalyses = competitorResults
    .filter((r) => r.status === "fulfilled")
    .map((r) => (r as PromiseFulfilledResult<{ username: string; analysis: ReturnType<typeof analyzeProfile> extends Promise<infer T> ? T : never }>).value.analysis);

  // Upsert profile
  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    handle,
    description: description.trim(),
    competitors,
    updated_at: new Date().toISOString(),
  });

  if (profileError) {
    console.error("Profile upsert error:", profileError.code);
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }

  // Save analysis
  const { error: analysisError } = await supabase.from("analyses").upsert(
    {
      user_id: user.id,
      user_analysis: userAnalysis,
      competitor_analyses: competitorAnalyses,
      scraped_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (analysisError) {
    await supabase.from("analyses").insert({
      user_id: user.id,
      user_analysis: userAnalysis,
      competitor_analyses: competitorAnalyses,
    });
  }

  return NextResponse.json({ success: true, userAnalysis, competitorAnalyses });
}
