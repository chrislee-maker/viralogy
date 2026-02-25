"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface Props {
  defaultValue: string;
  onNext: (handle: string) => void;
}

export function StepHandle({ defaultValue, onNext }: Props) {
  const [handle, setHandle] = useState(defaultValue);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = handle.replace(/^@/, "").trim();
    if (!clean) return;
    onNext(clean);
  }

  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)] font-sans mb-1">
        Step 1 of 3
      </p>
      <h2 className="font-serif text-2xl text-[var(--color-text)] mb-1">
        Your Instagram handle
      </h2>
      <p className="text-sm text-[var(--color-text-muted)] font-sans mb-6">
        The account you create content for — your posts will be analyzed too.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Handle"
          prefix="@"
          placeholder="yourcreatorhandle"
          value={handle}
          onChange={(e) => setHandle(e.target.value.replace(/^@/, ""))}
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />

        <Button
          type="submit"
          variant="accent"
          size="lg"
          className="w-full"
          disabled={!handle.trim()}
        >
          Continue
        </Button>
      </form>
    </div>
  );
}
