"use client";

import { useState, useEffect } from "react";
import { Settings, Zap, Shuffle, Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HookCard } from "./HookCard";
import { ProfilePanel } from "./ProfilePanel";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile, Analysis, GenerateResponse } from "@/lib/types";

interface Props {
  profile: UserProfile;
  analysis: Analysis | null;
  recentIdeas: string[];
}

export function GeneratorScreen({ profile, analysis, recentIdeas: initialIdeas }: Props) {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState("");
  const [showPanel, setShowPanel] = useState(false);
  const [recentIdeas, setRecentIdeas] = useState<string[]>(initialIdeas);
  const [copyAllDone, setCopyAllDone] = useState(false);

  async function generate(overrideIdea?: string) {
    const contentIdea = overrideIdea ?? idea;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentIdea }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Error ${res.status}`);
      }

      const data: GenerateResponse = await res.json();
      setResult(data);

      // Update recent ideas locally
      if (contentIdea.trim()) {
        setRecentIdeas((prev) => {
          const filtered = prev.filter((i) => i !== contentIdea.trim());
          return [contentIdea.trim(), ...filtered].slice(0, 10);
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }

    setLoading(false);
  }

  async function handleCopyAll() {
    if (!result) return;
    const text = result.hooks.map((h, i) => `${i + 1}. "${h.text}"`).join("\n");
    await navigator.clipboard.writeText(text);
    setCopyAllDone(true);
    setTimeout(() => setCopyAllDone(false), 2000);
  }

  const competitorList = profile.competitors.slice(0, 3).map((c) => `@${c}`).join(" ");

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-bg)]/95 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="wordmark">
            <span className="wordmark-bolt">⚡</span> viralogy
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-[var(--color-text-muted)] hidden sm:block">
              @{profile.handle}
            </span>
            <button
              onClick={() => setShowPanel(true)}
              className="p-1.5 rounded text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-raised)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
              aria-label="Open settings"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        {/* Idea input */}
        <div className="card mb-4">
          <label
            htmlFor="idea-input"
            className="block text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)] font-sans mb-3"
          >
            What&apos;s your content idea?
          </label>
          <textarea
            id="idea-input"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="e.g. showing my candle making process"
            rows={2}
            className="w-full bg-transparent text-[var(--color-text)] font-sans text-base placeholder:text-[var(--color-text-muted)] resize-none focus:outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                generate();
              }
            }}
          />
          <div className="flex gap-2 mt-3 pt-3 border-t border-[var(--color-border)]">
            <Button
              variant="accent"
              size="md"
              onClick={() => generate()}
              loading={loading}
              className="flex-1"
            >
              <Zap size={15} />
              Generate hooks
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={() => generate("")}
              loading={loading}
              title="Surprise me — no idea needed"
            >
              <Shuffle size={15} />
              <span className="hidden sm:inline">Surprise me</span>
            </Button>
          </div>
        </div>

        {/* Niche context bar */}
        <div className="flex items-center gap-2 mb-6 px-1">
          <span className="text-xs text-[var(--color-text-muted)] font-sans">
            Based on +100 viral reels from{" "}
            <span className="text-[var(--color-accent)] font-mono">{competitorList}</span>
            {profile.competitors.length > 3 && (
              <span> +{profile.competitors.length - 3} more</span>
            )}
          </span>
        </div>

        {/* Recent ideas */}
        {recentIdeas.length > 0 && !loading && !result && (
          <div className="mb-6">
            <p className="text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)] font-sans mb-2">
              Recent ideas
            </p>
            <div className="flex flex-wrap gap-2">
              {recentIdeas.map((i) => (
                <button
                  key={i}
                  onClick={() => {
                    setIdea(i);
                    generate(i);
                  }}
                  className="text-xs px-3 py-1.5 rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] font-sans hover:border-[var(--color-accent)]/40 hover:text-[var(--color-text)] transition-colors truncate max-w-[240px]"
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-4 rounded border border-[var(--color-error)]/30 bg-[var(--color-error)]/10 px-4 py-3 text-sm text-[var(--color-error)] font-sans">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-8 h-8 border-2 border-[var(--color-accent)]/30 border-t-[var(--color-accent)] rounded-full animate-spin" />
            <p className="text-sm text-[var(--color-text-muted)] font-sans animate-pulse-soft">
              Generating hooks from your niche data...
            </p>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div>
            {result.idea_analysis && (
              <div className="mb-5 px-1">
                <p className="text-sm text-[var(--color-text-muted)] font-sans italic">
                  &ldquo;{result.idea_analysis}&rdquo;
                </p>
              </div>
            )}

            <div className="flex flex-col gap-4 mb-6">
              {result.hooks.map((hook, i) => (
                <HookCard key={i} hook={hook} index={i} />
              ))}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => generate()}
                loading={loading}
              >
                <RefreshCw size={13} />
                Regenerate
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyAll}
              >
                <Copy size={13} />
                {copyAllDone ? "Copied all" : "Copy all"}
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Profile panel */}
      {showPanel && (
        <ProfilePanel
          profile={profile}
          analysis={analysis}
          onClose={() => setShowPanel(false)}
        />
      )}
    </div>
  );
}
