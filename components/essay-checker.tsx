"use client";

import { FormEvent, useEffect, useState } from "react";
import CheckResult from "@/components/check-result";
import PaywallModal from "@/components/paywall-modal";
import type { EssayCheckMode, EssayCheckResponse } from "@/lib/ielts-schema";

type ErrorPayload = {
  error?: string;
};

const FREE_USAGE_LIMIT = 3;
const LOCAL_USAGE_KEY = "writeband-free-usage-count";

function isErrorPayload(
  payload: EssayCheckResponse | ErrorPayload,
): payload is ErrorPayload {
  return "error" in payload;
}

function getWordCount(text: string) {
  const value = text.trim();

  if (!value) {
    return 0;
  }

  return value.split(/\s+/).length;
}

function normalizeErrorMessage(message?: string) {
  if (message === "Free limit reached") {
    return "Free limit reached. Please upgrade.";
  }

  return message;
}

function getStoredUsageCount() {
  if (typeof window === "undefined") {
    return 0;
  }

  const value = window.localStorage.getItem(LOCAL_USAGE_KEY);
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }

  return parsed;
}

function storeUsageCount(count: number) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(LOCAL_USAGE_KEY, String(count));
}

export default function EssayChecker() {
  const [essay, setEssay] = useState("");
  const [result, setResult] = useState<EssayCheckResponse | null>(null);
  const [band8Result, setBand8Result] = useState<EssayCheckResponse | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [hasReachedLimit, setHasReachedLimit] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);

  const wordCount = getWordCount(essay);
  const isBusy = isSubmitting || isRewriting;

  useEffect(() => {
    const usageCount = getStoredUsageCount();

    if (usageCount >= FREE_USAGE_LIMIT) {
      setHasReachedLimit(true);
    }
  }, []);

  async function requestEssay(mode: EssayCheckMode) {
    if (hasReachedLimit) {
      setIsPaywallOpen(true);
      return null;
    }

    if (mode === "check") {
      setIsSubmitting(true);
      setBand8Result(null);
      setResult(null);
    } else {
      setIsRewriting(true);
    }

    try {
      const response = await fetch("/api/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ essay, mode }),
      });

      const payload = (await response.json()) as EssayCheckResponse | ErrorPayload;

      if (!response.ok) {
        const message = isErrorPayload(payload) ? payload.error : undefined;
        const normalizedMessage = normalizeErrorMessage(message);

        if (message === "Free limit reached") {
          setHasReachedLimit(true);
          setIsPaywallOpen(true);
          storeUsageCount(FREE_USAGE_LIMIT);
        }

        throw new Error(
          normalizedMessage || "Something went wrong while checking the essay.",
        );
      }

      if (isErrorPayload(payload)) {
        const normalizedMessage = normalizeErrorMessage(payload.error);

        if (payload.error === "Free limit reached") {
          setHasReachedLimit(true);
          setIsPaywallOpen(true);
          storeUsageCount(FREE_USAGE_LIMIT);
        }

        throw new Error(
          normalizedMessage || "Something went wrong while checking the essay.",
        );
      }

      if (mode === "check") {
        setResult(payload);
      } else {
        setBand8Result(payload);
      }

      const nextUsageCount = getStoredUsageCount() + 1;
      storeUsageCount(nextUsageCount);

      if (nextUsageCount >= FREE_USAGE_LIMIT) {
        setHasReachedLimit(true);
        setIsPaywallOpen(true);
      }

      return payload;
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while checking the essay.";

      setError(message);
      return null;
    } finally {
      setIsSubmitting(false);
      setIsRewriting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!essay.trim()) {
      setError("Please paste your essay before checking.");
      return;
    }

    if (essay.length > 3000) {
      setError("Essay must be 3000 characters or fewer.");
      return;
    }

    await requestEssay("check");
  }

  async function handleBand8Rewrite() {
    setError("");
    await requestEssay("rewrite-band-8");
  }

  return (
    <>
      <section id="checker" aria-label="IELTS essay checker" className="space-y-8">
        <form
          className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/85 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl"
          onSubmit={handleSubmit}
        >
          <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]">
            <div className="p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-blue-700">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Live checker
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-500">
                  {wordCount > 0 ? `${wordCount} words` : "Paste your essay"}
                </span>
              </div>

              <h2 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[2rem]">
                Paste your IELTS Writing Task 2 essay
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                Get a conversion-ready review with a clear band score, a scoring
                breakdown, mistake highlights, and a stronger improved version.
              </p>

              <div className="mt-7">
                <label
                  className="mb-3 block text-sm font-semibold tracking-tight text-slate-900"
                  htmlFor="essay"
                >
                  Essay text
                </label>
                <textarea
                  id="essay"
                  className="min-h-[320px] w-full rounded-[22px] border border-slate-200 bg-white px-5 py-4 text-[15px] leading-7 text-slate-800 shadow-[0_2px_10px_rgba(15,23,42,0.03)] outline-none transition duration-200 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:shadow-[0_0_0_5px_rgba(59,130,246,0.12)]"
                  name="essay"
                  placeholder="Some people believe that online education is more effective than traditional classroom learning. Discuss both views and give your opinion..."
                  value={essay}
                  onChange={(event) => setEssay(event.target.value)}
                />
              </div>

              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-6 text-slate-500">
                  Free tier: 3 AI actions per IP, then upgrade to unlock more checks and
                  Band 8 rewrites.
                </p>
                <button
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(15,23,42,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-600 active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
                  disabled={isBusy}
                  type="submit"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Checking Essay
                    </>
                  ) : (
                    <>
                      Check Essay
                      <span aria-hidden="true">-&gt;</span>
                    </>
                  )}
                </button>
              </div>

              {error ? (
                <div
                  aria-live="polite"
                  className="mt-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              ) : null}
            </div>

            <aside className="flex flex-col justify-between gap-4 border-t border-slate-200/80 bg-slate-50/80 p-6 sm:p-8 lg:border-l lg:border-t-0">
              <div className="rounded-[24px] border border-slate-200/70 bg-white/90 p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Conversion-focused output
                </p>
                <h3 className="mt-3 text-lg font-semibold tracking-tight text-slate-950">
                  Structured for action
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Users see a clear band score, a scoring breakdown, a mistake list, and
                  a rewrite they can act on immediately.
                </p>
              </div>

              <div className="rounded-[24px] border border-slate-200/70 bg-white/90 p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Monetization
                </p>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                    <span>3 free AI actions to demonstrate value quickly.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                    <span>Band 8 rewrites create a natural premium upsell moment.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                    <span>Paywall appears the moment the free tier is exhausted.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-[24px] border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                  OpenAI-powered
                </p>
                <p className="mt-3 text-sm leading-7 text-slate-700">
                  The route and core model call stay in place, while the output is now
                  shaped for a higher-converting SaaS experience.
                </p>
              </div>
            </aside>
          </div>
        </form>

        {result ? (
          <CheckResult
            band8Result={band8Result}
            isBlocked={hasReachedLimit}
            isRewriting={isRewriting}
            onBlockedAction={() => setIsPaywallOpen(true)}
            onRewrite={handleBand8Rewrite}
            result={result}
          />
        ) : null}
      </section>

      <PaywallModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
      />
    </>
  );
}
