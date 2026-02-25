"use client";

import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  prefix?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, prefix, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)] font-sans">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {prefix && (
            <span className="absolute left-3.5 text-[var(--color-text-muted)] font-mono text-sm select-none">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            className={[
              "w-full bg-[var(--color-surface)] border border-[var(--color-border)]",
              "text-[var(--color-text)] font-sans text-sm",
              "rounded px-3.5 py-2.5",
              "placeholder:text-[var(--color-text-muted)]",
              "transition-colors duration-150",
              "focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]",
              "disabled:opacity-40 disabled:cursor-not-allowed",
              prefix ? "pl-8" : "",
              error ? "border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]" : "",
              className,
            ].join(" ")}
            {...props}
          />
        </div>
        {error && (
          <p className="text-xs text-[var(--color-error)] font-sans">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)] font-sans">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={[
            "w-full bg-[var(--color-surface)] border border-[var(--color-border)]",
            "text-[var(--color-text)] font-sans text-sm",
            "rounded px-3.5 py-2.5",
            "placeholder:text-[var(--color-text-muted)]",
            "transition-colors duration-150 resize-none",
            "focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            error ? "border-[var(--color-error)] focus:border-[var(--color-error)]" : "",
            className,
          ].join(" ")}
          {...props}
        />
        {error && (
          <p className="text-xs text-[var(--color-error)] font-sans">{error}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
