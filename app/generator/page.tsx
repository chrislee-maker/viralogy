import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { GeneratorScreen } from "@/components/generator/GeneratorScreen";
import type { UserProfile, Analysis } from "@/lib/types";

export default async function GeneratorPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch profile
  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profileData) {
    redirect("/onboarding");
  }

  // Fetch latest analysis
  const { data: analysisData } = await supabase
    .from("analyses")
    .select("*")
    .eq("user_id", user.id)
    .order("scraped_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Fetch recent ideas
  const { data: ideasData } = await supabase
    .from("ideas")
    .select("idea")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const recentIdeas = ideasData?.map((i) => i.idea) ?? [];

  return (
    <GeneratorScreen
      profile={profileData as UserProfile}
      analysis={analysisData as Analysis | null}
      recentIdeas={recentIdeas}
    />
  );
}
