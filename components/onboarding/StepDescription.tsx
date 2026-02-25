"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface Props {
  defaultValue: string;
  onNext: (description: string) => void;
  onBack: () => void;
}

const EXAMPLES = [
  "I make soy candles and sell them on Etsy",
  "I'm a fitness coach specializing in postpartum recovery",
  "I create digital art and sell Procreate brushes",
  "I'm a pastry chef sharing French baking tutorials",
];

export function StepDescription({ defaultValue, onNext, onBack }: Props) {
  const [description, setDescription] = useState(defaultValue);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;
    onNext(description.trim());
  }

  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)] font-sans mb-1">
        Step 3 of 3
      </p>
      <h2 className="font-serif text-2xl text-[var(--color-text)] mb-1">
        What do you make or sell?
      </h2>
      <p className="text-sm text-[var(--color-text-muted)] font-sans mb-6">
        A sentence or two. This powers the AI context.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Textarea
          label="Description"
          placeholder="e.g. I make handmade soy candles and sell them online"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          autoFocus
        />

        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setDescription(ex)}
              className="text-xs px-2.5 py-1 rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] font-sans hover:border-[var(--color-accent)]/40 hover:text-[var(--color-text)] transition-colors"
            >
              {ex}
            </button>
          ))}
        </div>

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
            disabled={!description.trim()}
          >
            Analyze my niche
          </Button>
        </div>
      </form>
    </div>
  );
}
