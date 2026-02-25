"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StepHandle } from "./StepHandle";
import { StepCompetitors } from "./StepCompetitors";
import { StepDescription } from "./StepDescription";

export interface OnboardingData {
  handle: string;
  competitors: string[];
  description: string;
}

export function OnboardingFlow() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    handle: "",
    competitors: [],
    description: "",
  });
  const router = useRouter();

  function next(partial: Partial<OnboardingData>) {
    setData((prev) => ({ ...prev, ...partial }));
    setStep((s) => s + 1);
  }

  function handleComplete(description: string) {
    const final = { ...data, description };
    // Store in sessionStorage for the scraping page
    sessionStorage.setItem("onboarding", JSON.stringify(final));
    router.push("/scraping");
  }

  const steps = [
    <StepHandle
      key="handle"
      defaultValue={data.handle}
      onNext={(handle) => next({ handle })}
    />,
    <StepCompetitors
      key="competitors"
      defaultValue={data.competitors}
      onNext={(competitors) => next({ competitors })}
      onBack={() => setStep((s) => s - 1)}
    />,
    <StepDescription
      key="description"
      defaultValue={data.description}
      onNext={handleComplete}
      onBack={() => setStep((s) => s - 1)}
    />,
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[var(--color-bg)]">
      {/* Hero tagline on step 0 */}
      {step === 0 && (
        <div className="mb-12 text-center animate-fade-slide-up">
          <div className="wordmark mb-6">
            <span className="wordmark-bolt">⚡</span> viralogy
          </div>
          <h1 className="font-serif text-4xl md:text-5xl text-[var(--color-text)] mb-3 leading-tight">
            stop guessing.
            <br />
            start knowing.
          </h1>
          <p className="text-[var(--color-text-muted)] font-sans text-base md:text-lg">
            hooks that work{" "}
            <em className="font-serif italic text-[var(--color-accent)]">
              in your niche
            </em>
          </p>
        </div>
      )}

      {/* Step indicator */}
      <div className="flex gap-1.5 mb-8">
        {steps.map((_, i) => (
          <div
            key={i}
            className={[
              "h-1 rounded-full transition-all duration-300",
              i === step
                ? "w-6 bg-[var(--color-accent)]"
                : i < step
                ? "w-3 bg-[var(--color-accent)]/40"
                : "w-3 bg-[var(--color-border)]",
            ].join(" ")}
          />
        ))}
      </div>

      <div
        key={step}
        className="w-full max-w-md animate-fade-slide-up"
        style={{ animationDelay: "0.05s" }}
      >
        {steps[step]}
      </div>
    </div>
  );
}
