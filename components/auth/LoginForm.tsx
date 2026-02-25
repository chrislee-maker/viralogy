"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useRouter } from "next/navigation";

type Mode = "login" | "signup";

export function LoginForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      });
      if (error) {
        setError(error.message);
      } else {
        setMessage("Check your email to confirm your account.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
      } else {
        router.push("/");
        router.refresh();
      }
    }

    setLoading(false);
  }

  async function handleGoogleOAuth() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8">
        <div className="wordmark mb-6">
          <span className="wordmark-bolt">⚡</span> viralogy
        </div>
        <h1 className="font-serif text-3xl text-[var(--color-text)] mb-1.5">
          {mode === "login" ? "Welcome back." : "Start knowing."}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] font-sans">
          {mode === "login"
            ? "Sign in to your account"
            : "Create your account — it's free"}
        </p>
      </div>

      {message ? (
        <div className="rounded border border-[var(--color-success)]/30 bg-[var(--color-success)]/10 px-4 py-3 text-sm text-[var(--color-success)] font-sans">
          {message}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />

          {error && (
            <p className="text-sm text-[var(--color-error)] font-sans">{error}</p>
          )}

          <Button
            type="submit"
            variant="accent"
            size="lg"
            loading={loading}
            className="w-full mt-1"
          >
            {mode === "login" ? "Sign in" : "Create account"}
          </Button>

          <div className="relative flex items-center gap-3 py-1">
            <div className="flex-1 border-t border-[var(--color-border)]" />
            <span className="text-xs text-[var(--color-text-muted)] font-sans">or</span>
            <div className="flex-1 border-t border-[var(--color-border)]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleOAuth}
            className="w-full flex items-center justify-center gap-2.5 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] font-sans transition-colors hover:border-[var(--color-accent)]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
          >
            <GoogleIcon />
            Continue with Google
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-[var(--color-text-muted)] font-sans">
        {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
          }}
          className="text-[var(--color-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded"
        >
          {mode === "login" ? "Sign up" : "Sign in"}
        </button>
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M15.68 8.18c0-.57-.05-1.12-.14-1.64H8v3.1h4.29a3.67 3.67 0 01-1.59 2.41v2h2.57c1.5-1.38 2.41-3.42 2.41-5.87z"
        fill="#4285F4"
      />
      <path
        d="M8 16c2.16 0 3.97-.71 5.29-1.93l-2.57-2a4.8 4.8 0 01-7.16-2.52H.9v2.07A8 8 0 008 16z"
        fill="#34A853"
      />
      <path
        d="M3.56 9.55A4.82 4.82 0 013.31 8c0-.54.09-1.07.25-1.55V4.38H.9A8 8 0 000 8c0 1.3.31 2.52.9 3.62l2.66-2.07z"
        fill="#FBBC05"
      />
      <path
        d="M8 3.18c1.22 0 2.31.42 3.17 1.24l2.37-2.37A8 8 0 00.9 4.38L3.56 6.45A4.77 4.77 0 018 3.18z"
        fill="#EA4335"
      />
    </svg>
  );
}
