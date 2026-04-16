"use client";

import { FormEvent, useState } from "react";
import type { EssayCheckResponse } from "@/lib/ielts-schema";

type ErrorPayload = {
  error?: string;
};

const criteria = [
  {
    key: "taskResponse",
    title: "Task",
    subtitle: "Task response",
  },
  {
    key: "coherenceAndCohesion",
    title: "Coherence",
    subtitle: "Coherence & cohesion",
  },
  {
    key: "lexicalResource",
    title: "Vocabulary",
    subtitle: "Lexical resource",
  },
  {
    key: "grammaticalRangeAndAccuracy",
    title: "Grammar",
    subtitle: "Range & accuracy",
  },
] as const;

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

export default function EssayChecker() {
  const [essay, setEssay] = useState("");
  const [result, setResult] = useState<EssayCheckResponse | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const wordCount = getWordCount(essay);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!essay.trim()) {
      setError("Please paste your essay before checking.");
      return;
    }

    if (essay.length > 3000) {
      setError("Essay must be 3000 characters or fewer.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ essay }),
      });

      const payload = (await response.json()) as EssayCheckResponse | ErrorPayload;

      if (!response.ok) {
        const message = isErrorPayload(payload) ? payload.error : undefined;
        const normalizedMessage =
          message === "Free limit reached"
            ? "Free limit reached. Please upgrade."
            : message;

        throw new Error(
          normalizedMessage || "Something went wrong while checking the essay.",
        );
      }

      if (isErrorPayload(payload)) {
        const normalizedMessage =
          payload.error === "Free limit reached"
            ? "Free limit reached. Please upgrade."
            : payload.error;

        throw new Error(
          normalizedMessage || "Something went wrong while checking the essay.",
        );
      }

      setResult(payload);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while checking the essay.";

      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const priorityItems = result
    ? [
        {
          label: "Task",
          text: result.feedback.taskResponse,
        },
        {
          label: "Coherence",
          text: result.feedback.coherenceAndCohesion,
        },
        {
          label: "Vocabulary",
          text: result.feedback.lexicalResource,
        },
        {
          label: "Grammar",
          text: result.feedback.grammaticalRangeAndAccuracy,
        },
        {
          label: "Next step",
          text: result.feedback.nextStep,
        },
      ]
    : [];

  return (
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
              Drop in your draft and get an instant band estimate, criterion-by-criterion
              guidance, and a cleaner improved version designed for faster revision.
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
                Free tier: 3 checks per IP, with a short cooldown and 3000 character max.
              </p>
              <button
                className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(15,23,42,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-600 active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
                disabled={isSubmitting}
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
                Instant clarity
              </p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight text-slate-950">
                See what matters first
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                The result view is built to spotlight your overall band estimate, the
                core IELTS criteria, and the next revision priority.
              </p>
            </div>

            <div className="rounded-[24px] border border-slate-200/70 bg-white/90 p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Practice workflow
              </p>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span>Paste a full Task 2 draft into the editor.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span>Review criterion feedback and weak points.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span>Compare your original with the improved rewrite.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-[24px] border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                OpenAI-powered
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-700">
                The existing server-side check flow stays intact, so the UI upgrade does
                not expose your secret key or change the underlying API route.
              </p>
            </div>
          </aside>
        </div>
      </form>

      {result ? (
        <section aria-live="polite" className="animate-fade-up space-y-6">
          <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/90 p-6 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">
                  Result
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-[2rem]">
                  Your writing review is ready
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                  Use the overall band estimate as a quick benchmark, then work through
                  the four IELTS criteria to sharpen the next revision.
                </p>
              </div>

              <div className="rounded-[26px] bg-gradient-to-br from-slate-950 via-slate-900 to-blue-900 p-[1px] shadow-[0_25px_60px_rgba(15,23,42,0.2)]">
                <div className="rounded-[25px] bg-slate-950 px-6 py-5 text-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">
                    Band score
                  </p>
                  <div className="mt-3 flex items-end gap-2">
                    <span className="text-6xl font-semibold tracking-[-0.08em]">
                      {result.bandScore.toFixed(1)}
                    </span>
                    <span className="pb-2 text-sm text-slate-300">/ 9</span>
                  </div>
                  <p className="mt-3 max-w-[18rem] text-sm leading-6 text-slate-300">
                    Estimated overall IELTS writing level based on your current essay.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {criteria.map((criterion) => (
                <article
                  key={criterion.key}
                  className="group rounded-[22px] border border-slate-200/80 bg-slate-50/80 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        {criterion.subtitle}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold tracking-tight text-slate-950">
                        {criterion.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white">
                      Overall {result.bandScore.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {result.feedback[criterion.key]}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className="rounded-[28px] border border-slate-200/80 bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                Mistakes & priorities
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                What to improve next
              </h3>
              <ul className="mt-6 space-y-4">
                {priorityItems.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-start gap-4 rounded-[22px] border border-slate-200/80 bg-slate-50/80 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-700">
                      <svg
                        aria-hidden="true"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 9v4" />
                        <path d="M12 17h.01" />
                        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{item.label}</p>
                      <p className="mt-1 text-sm leading-7 text-slate-600">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-[28px] border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 shadow-[0_24px_70px_rgba(59,130,246,0.08)] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">
                    Improved version
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                    Stronger rewrite
                  </h3>
                </div>
                <span className="rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                  Refined draft
                </span>
              </div>

              <p className="mt-6 whitespace-pre-wrap rounded-[24px] border border-white/80 bg-white/75 p-5 text-sm leading-8 text-slate-700 shadow-sm">
                {result.improvedVersion}
              </p>
            </section>
          </div>
        </section>
      ) : null}
    </section>
  );
}
