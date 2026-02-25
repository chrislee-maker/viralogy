import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { transcribeVideo } from "@/lib/transcribe";

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { videoUrl } = body;

  if (!videoUrl || typeof videoUrl !== "string" || !isValidHttpUrl(videoUrl)) {
    return NextResponse.json({ error: "A valid https videoUrl is required" }, { status: 400 });
  }

  const transcript = await transcribeVideo(videoUrl);
  return NextResponse.json({ transcript });
}
