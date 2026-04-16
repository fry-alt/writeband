import type { EssayCheckResponse } from "@/lib/ielts-schema";

const breakdownItems = [
  {
    key: "task",
    title: "Task Response",
    accent: "from-blue-500/15 to-sky-500/10 text-blue-700",
  },
  {
    key: "coherence",
    title: "Coherence & Cohesion",
    accent: "from-violet-500/15 to-indigo-500/10 text-violet-700",
  },
  {
    key: "vocab",
    title: "Vocabulary",
    accent: "from-emerald-500/15 to-teal-500/10 text-emerald-700",
  },
  {
    key: "grammar",
    title: "Grammar",
    accent: "from-amber-500/15 to-orange-500/10 text-amber-700",
  },
] as const;

type CheckResultProps = {
  result: EssayCheckResponse;
  band8Result: EssayCheckResponse | null;
  isBlocked: boolean;
  isRewriting: boolean;
  onBlockedAction: () => void;
  onRewrite: () => void;
};

function LoadingPill() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-500 shadow-sm">
      <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-300 border-t-slate-700 animate-spin" />
      Rewriting to Band 8
    </span>
  );
}

export default function CheckResult({
  result,
  band8Result,
  isBlocked,
  isRewriting,
  onBlockedAction,
  onRewrite,
}: CheckResultProps) {
  const handleRewrite = isBlocked ? onBlockedAction : onRewrite;

  return (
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
              Review the overall band first, then move through the scoring breakdown,
              biggest issues, and the stronger rewrite to turn feedback into the next
              draft.
            </p>
          </div>

          <div className="rounded-[26px] bg-gradient-to-br from-slate-950 via-slate-900 to-blue-900 p-[1px] shadow-[0_25px_60px_rgba(15,23,42,0.2)]">
            <div className="rounded-[25px] bg-slate-950 px-6 py-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">
                Band score
              </p>
              <div className="mt-3 flex items-end gap-2">
                <span className="text-6xl font-semibold tracking-[-0.08em]">
                  {result.band.toFixed(1)}
                </span>
                <span className="pb-2 text-sm text-slate-300">/ 9</span>
              </div>
              <p className="mt-3 max-w-[18rem] text-sm leading-6 text-slate-300">
                Estimated IELTS Writing Task 2 score based on the essay you submitted.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold tracking-tight text-slate-950">
              Breakdown
            </h3>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Based on IELTS scoring criteria
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {breakdownItems.map((item) => (
              <article
                key={item.key}
                className="group rounded-[22px] border border-slate-200/80 bg-slate-50/80 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white"
              >
                <div
                  className={`inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${item.accent}`}
                >
                  {item.title}
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {result[item.key]}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <section className="rounded-[28px] border border-slate-200/80 bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            Mistakes
          </p>
          <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            Biggest issues to fix
          </h3>
          <ul className="mt-6 space-y-4">
            {result.mistakes.map((mistake) => (
              <li
                key={mistake}
                className="flex items-start gap-4 rounded-[22px] border border-rose-100 bg-rose-50/70 p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-600/10 text-rose-700">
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
                <p className="text-sm leading-7 text-slate-700">{mistake}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[28px] border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 shadow-[0_24px_70px_rgba(59,130,246,0.08)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">
                Improved Version
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                Stronger rewrite
              </h3>
            </div>
            <span className="rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
              Instant AI feedback
            </span>
          </div>

          <p className="mt-6 whitespace-pre-wrap rounded-[24px] border border-white/80 bg-white/75 p-5 text-sm leading-8 text-slate-700 shadow-sm">
            {result.improved}
          </p>
        </section>
      </div>

      <section className="rounded-[28px] border border-slate-200/80 bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Upgrade the outcome
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
              Make it Band 8
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
              Ask the model to rewrite your essay to a Band 8 level and show the
              upgraded version in a separate premium card.
            </p>
          </div>

          {isRewriting ? (
            <LoadingPill />
          ) : (
            <button
              className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(15,23,42,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-violet-600 active:translate-y-0 active:scale-[0.99]"
              onClick={handleRewrite}
              type="button"
            >
              Rewrite to Band 8
              <span aria-hidden="true">-&gt;</span>
            </button>
          )}
        </div>

        {band8Result ? (
          <div className="mt-6 rounded-[24px] border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-violet-700">
                  Band 8 Rewrite
                </p>
                <h4 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                  Upgrade version
                </h4>
              </div>
              <span className="rounded-full border border-violet-100 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-violet-700">
                Target band {band8Result.band.toFixed(1)}
              </span>
            </div>

            <p className="mt-5 whitespace-pre-wrap rounded-[20px] border border-white/80 bg-white/80 p-5 text-sm leading-8 text-slate-700">
              {band8Result.improved}
            </p>
          </div>
        ) : null}
      </section>
    </section>
  );
}
