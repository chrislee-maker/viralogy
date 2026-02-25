import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ScrapingProgress } from "@/components/scraping/ScrapingProgress";

export default async function ScrapingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return <ScrapingProgress />;
}
