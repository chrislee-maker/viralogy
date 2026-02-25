"use client";

import { useState } from "react";
import { X, RefreshCw, LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile, Analysis } from "@/lib/types";
import { useRouter } from "next/navigation";

interface Props {
  profile: UserProfile;
  analysis: Analysis | null;
  onClose: () => void;
}

export function ProfilePanel({ profile, analysis, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const supabase = createClient();

  async function handleRescrape() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle: profile.handle,
          competitors: profile.competitors,
          description: profile.description,
        }),
      });
      if (!res.ok) throw new Error("Scrape failed");
      setMessage("Niche data updated.");
      router.refresh();
    } catch {
      setMessage("Something went wrong. Try again.");
    }
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/auth/login");
  }

  const scrapedDate = analysis?.scraped_at
    ? new Date(analysis.scraped_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 animate-fade-in"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-[var(--color-bg)] border-l border-[var(--color-border)] z-50 flex flex-col animate-fade-slide-up overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
          <h2 className="font-serif text-lg text-[var(--color-text)]">Profile</h2>
          <button
            onClick={onClose}
            className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
            aria-label="Close panel"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 px-6 py-6 flex flex-col gap-6">
          {/* Handle */}
          <div>
            <p className="section-label">Handle</p>
            <p className="font-mono text-lg text-[var(--color-text)]">
              @{profile.handle}
            </p>
          </div>

          {/* Description */}
          <div>
            <p className="section-label">What you make/sell</p>
            <p className="text-sm text-[var(--color-text)] font-sans leading-relaxed">
              {profile.description}
            </p>
          </div>

          {/* Competitors */}
          <div>
            <p className="section-label">Competitors</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {profile.competitors.map((c) => (
                <span key={c} className="competitor-pill">
                  @{c}
                </span>
              ))}
            </div>
          </div>

          {/* Last scraped */}
          {scrapedDate && (
            <div>
              <p className="section-label">Last scraped</p>
              <p className="text-sm text-[var(--color-text-muted)] font-sans">{scrapedDate}</p>
            </div>
          )}

          {message && (
            <p className="text-sm font-sans text-[var(--color-success)]">{message}</p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[var(--color-border)] flex flex-col gap-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleRescrape}
            loading={loading}
          >
            <RefreshCw size={14} />
            Re-scrape data
          </Button>
          <Button
            variant="danger"
            className="w-full"
            onClick={handleLogout}
          >
            <LogOut size={14} />
            Log out
          </Button>
        </div>
      </div>
    </>
  );
}
