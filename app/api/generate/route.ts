import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateHooks } from "@/lib/claude";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const rawIdea = body.contentIdea;
  const contentIdea =
    typeof rawIdea === "string" ? rawIdea.trim().slice(0, 300) : "";

  // Fetch profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  // Fetch latest analysis
  const { data: analysis, error: analysisError } = await supabase
    .from("analyses")
    .select("*")
    .eq("user_id", user.id)
    .order("scraped_at", { ascending: false })
    .limit(1)
    .single();

  if (analysisError || !analysis) {
    return NextResponse.json(
      { error: "No analysis data found. Please scrape first." },
      { status: 404 }
    );
  }

  const userAnalysis = analysis.user_analysis;
  const competitorAnalyses = analysis.competitor_analyses ?? [];

  if (!userAnalysis) {
    return NextResponse.json({ error: "Analysis is incomplete." }, { status: 422 });
  }

  const result = await generateHooks(
    userAnalysis,
    competitorAnalyses,
    profile.handle,
    profile.description,
    contentIdea
  );

  // Save idea (non-fatal)
  if (contentIdea) {
    await supabase.from("ideas").insert({
      user_id: user.id,
      idea: contentIdea,
    });
  }

  return NextResponse.json(result);
}
