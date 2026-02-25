"use client";

import { useState, KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface Props {
  defaultValue: string[];
  onNext: (competitors: string[]) => void;
  onBack: () => void;
}

export function StepCompetitors({ defaultValue, onNext, onBack }: Props) {
  const [competitors, setCompetitors] = useState<string[]>(defaultValue);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  function addCompetitor() {
    const clean = input.replace(/^@/, "").trim().toLowerCase();
    if (!clean) return;
    if (competitors.includes(clean)) {
      setError("Already added");
      return;
    }
    if (competitors.length >= 5) {
      setError("Maximum 5 competitors");
      return;
    }
    setCompetitors([...competitors, clean]);
    setInput("");
    setError("");
  }

  function removeCompetitor(handle: string) {
    setCompetitors(competitors.filter((c) => c !== handle));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addCompetitor();
    }
    if (e.key === "Backspace" && !input && competitors.length > 0) {
      setCompetitors(competitors.slice(0, -1));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (competitors.length < 2) {
      setError("Add at least 2 competitors");
      return;
    }
    onNext(competitors);
  }

  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)] font-sans mb-1">
        Step 2 of 3
      </p>
      <h2 className="font-serif text-2xl text-[var(--color-text)] mb-1">
        Add competitors
      </h2>
      <p className="text-sm text-[var(--color-text-muted)] font-sans mb-6">
        2–5 creators in your niche. Their viral hooks will inspire yours.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Competitor pills */}
        {competitors.length > 0 && (
          <div className="flex flex-wrap gap-2 p-3 rounded border border-[var(--color-border)] bg-[var(--color-surface)] min-h-[44px]">
            {competitors.map((handle) => (
              <span
                key={handle}
                className="competitor-pill"
              >
                @{handle}
                <button
                  type="button"
                  onClick={() => removeCompetitor(handle)}
                  className="ml-1 hover:text-[var(--color-error)] transition-colors focus-visible:outline-none"
                  aria-label={`Remove @${handle}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Input
            prefix="@"
            placeholder="competitorhandle"
            value={input}
            onChange={(e) => {
              setInput(e.target.value.replace(/^@/, ""));
              setError("");
            }}
            onKeyDown={handleKeyDown}
            error={error}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={competitors.length >= 5}
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            onClick={addCompetitor}
            disabled={!input.trim() || competitors.length >= 5}
            className="shrink-0 self-start"
          >
            Add
          </Button>
        </div>

        <p className="text-xs text-[var(--color-text-muted)] font-sans">
          {competitors.length}/5 added{" "}
          {competitors.length < 2 && (
            <span className="text-[var(--color-accent)]">
              — need at least 2
            </span>
          )}
        </p>

        <div className="flex gap-3 mt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onBack}
            className="flex-1"
          >
            Back
          </Button>
          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="flex-[2]"
            disabled={competitors.length < 2}
          >
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
}
