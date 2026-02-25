"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Circle, Loader } from "lucide-react";
import type { OnboardingData } from "@/components/onboarding/OnboardingFlow";

type StepStatus = "pending" | "active" | "done" | "error";

interface Step {
  id: string;
  label: string;
  status: StepStatus;
}

function buildSteps(handle: string, competitors: string[]): Step[] {
  const steps: Step[] = [];

  steps.push({
    id: `pull-${handle}`,
    label: `Pulling @${handle}'s top reels...`,
    status: "pending",
  });
  steps.push({
    id: `transcribe-${handle}`,
    label: `Transcribing @${handle}'s top 5...`,
    status: "pending",
  });

  for (const comp of competitors) {
    steps.push({
      id: `pull-${comp}`,
      label: `Pulling @${comp}'s top reels...`,
      status: "pending",
    });
    steps.push({
      id: `transcribe-${comp}`,
      label: `Transcribing @${comp}'s top 5...`,
      status: "pending",
    });
  }

  steps.push({
    id: "save",
    label: "Saving your niche profile...",
    status: "pending",
  });

  return steps;
}

export function ScrapingProgress() {
  const [steps, setSteps] = useState<Step[]>([]);
  const [error, setError] = useState("");
  const [currentIdx, setCurrentIdx] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const raw = sessionStorage.getItem("onboarding");
    if (!raw) {
      router.push("/onboarding");
      return;
    }

    const data: OnboardingData = JSON.parse(raw);
    const initialSteps = buildSteps(data.handle, data.competitors);
    setSteps(initialSteps);

    startScraping(data, initialSteps);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startScraping(data: OnboardingData, initialSteps: Step[]) {
    // Animate through steps while the real API call runs
    // We'll fake step-by-step progress since the API is a single batch call
    const allHandles = [data.handle, ...data.competitors];
    let stepIndex = 0;

    // Activate each step pair progressively
    const interval = setInterval(() => {
      setSteps((prev) => {
        const next = [...prev];
        if (next[stepIndex]) {
          next[stepIndex] = { ...next[stepIndex], status: "active" };
          if (stepIndex > 0 && next[stepIndex - 1].status === "active") {
            next[stepIndex - 1] = { ...next[stepIndex - 1], status: "done" };
          }
        }
        return next;
      });
      stepIndex++;
    }, 8000); // ~8s per step (total ~2-4 min for real scraping)

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      clearInterval(interval);

      if (!res.ok) {
        const { error: apiError } = await res.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(apiError || `HTTP ${res.status}`);
      }

      // Mark all as done
      setSteps((prev) =>
        prev.map((s, i) => ({
          ...s,
          status: i === prev.length - 1 ? "active" : "done",
        }))
      );

      await delay(1500);

      setSteps((prev) =>
        prev.map((s) => ({ ...s, status: "done" }))
      );

      await delay(800);

      sessionStorage.removeItem("onboarding");
      router.push("/generator");
    } catch (err) {
      clearInterval(interval);
      const msg = err instanceof Error ? err.message : "Scraping failed";
      setError(msg);
      setSteps((prev) =>
        prev.map((s) =>
          s.status === "active" ? { ...s, status: "error" } : s
        )
      );
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[var(--color-bg)]">
      <div className="w-full max-w-md">
        <div className="wordmark mb-8 text-center">
          <span className="wordmark-bolt">⚡</span> viralogy
        </div>

        <h2 className="font-serif text-2xl text-[var(--color-text)] mb-2 text-center">
          Analyzing your niche
        </h2>
        <p className="text-sm text-[var(--color-text-muted)] font-sans mb-8 text-center">
          Scraping viral reels and transcribing what they said.
          <br />
          This takes 2–4 minutes — hang tight.
        </p>

        <div className="card flex flex-col gap-3">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center gap-3">
              <StepIcon status={step.status} />
              <span
                className={[
                  "text-sm font-sans transition-colors duration-300",
                  step.status === "active"
                    ? "text-[var(--color-text)]"
                    : step.status === "done"
                    ? "text-[var(--color-text-muted)]"
                    : step.status === "error"
                    ? "text-[var(--color-error)]"
                    : "text-[var(--color-text-muted)]/40",
                ].join(" ")}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded border border-[var(--color-error)]/30 bg-[var(--color-error)]/10 px-4 py-3 text-sm text-[var(--color-error)] font-sans">
            {error}
            <button
              onClick={() => router.push("/onboarding")}
              className="mt-2 block underline hover:no-underline"
            >
              Go back and try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function StepIcon({ status }: { status: StepStatus }) {
  if (status === "done") {
    return <CheckCircle size={16} className="text-[var(--color-success)] shrink-0" />;
  }
  if (status === "active") {
    return <Loader size={16} className="text-[var(--color-accent)] shrink-0 animate-spin" />;
  }
  if (status === "error") {
    return <Circle size={16} className="text-[var(--color-error)] shrink-0" />;
  }
  return <Circle size={16} className="text-[var(--color-border)] shrink-0" />;
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
