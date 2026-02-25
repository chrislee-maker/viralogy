"use client";

import { useState } from "react";
import { Copy, Check, MapPin, BarChart2, Lightbulb } from "lucide-react";
import type { HookResult } from "@/lib/types";

interface Props {
  hook: HookResult;
  index: number;
}

export function HookCard({ hook, index }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(hook.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="hook-card animate-fade-slide-up"
      style={{ animationDelay: `${index * 0.07}s`, animationFillMode: "both" }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className="text-xs font-mono font-medium text-[var(--color-accent)] tracking-widest uppercase">
          Hook {index + 1}
        </span>
        <button
          onClick={handleCopy}
          className={[
            "shrink-0 flex items-center gap-1.5 text-xs font-sans px-2.5 py-1 rounded border transition-all duration-150",
            copied
              ? "border-[var(--color-success)]/40 text-[var(--color-success)] bg-[var(--color-success)]/10"
              : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40 hover:text-[var(--color-accent)]",
          ].join(" ")}
          aria-label="Copy hook"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <blockquote className="font-serif text-xl text-[var(--color-text)] leading-snug mb-4">
        &ldquo;{hook.text}&rdquo;
      </blockquote>

      <div className="flex flex-col gap-2 pt-3 border-t border-[var(--color-border)]">
        {hook.inspiration && (
          <div className="flex gap-2">
            <MapPin size={13} className="text-[var(--color-accent)] shrink-0 mt-0.5" />
            <div>
              <span className="text-xs text-[var(--color-text-muted)] font-sans">
                <span className="text-[var(--color-text)] font-medium">{hook.inspiration}</span>
                {hook.inspiration_post && (
                  <> — &ldquo;{hook.inspiration_post}&rdquo;</>
                )}
              </span>
            </div>
          </div>
        )}

        {hook.pattern && (
          <div className="flex gap-2">
            <BarChart2 size={13} className="text-[var(--color-accent)] shrink-0 mt-0.5" />
            <span className="text-xs text-[var(--color-text-muted)] font-sans">
              {hook.pattern}
            </span>
          </div>
        )}

        {hook.insight && (
          <div className="flex gap-2">
            <Lightbulb size={13} className="text-[var(--color-accent)] shrink-0 mt-0.5" />
            <span className="text-xs text-[var(--color-text-muted)] font-sans">
              {hook.insight}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
