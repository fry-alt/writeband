import EssayChecker from "@/components/essay-checker";

const highlights = [
  {
    title: "Estimated band score",
    description:
      "Receive a quick overall IELTS writing estimate with clean presentation and instant clarity.",
  },
  {
    title: "Criterion feedback",
    description:
      "Review task response, coherence, vocabulary, and grammar in a structured premium layout.",
  },
  {
    title: "Improved version",
    description:
      "See a stronger rewrite that preserves your meaning while improving fluency and control.",
  },
];

const trustItems = ["Based on IELTS scoring criteria", "Instant AI feedback"];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.16),transparent_42%),radial-gradient(circle_at_80%_14%,rgba(129,140,248,0.14),transparent_24%)]" />
      <div className="pointer-events-none absolute left-[-5rem] top-24 -z-10 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute right-[-6rem] top-32 -z-10 h-80 w-80 rounded-full bg-indigo-200/35 blur-3xl" />

      <main className="mx-auto flex min-h-screen max-w-[920px] flex-col px-4 pb-20 pt-5 sm:px-6 sm:pt-6 lg:px-8">
        <header className="mb-14 flex items-center justify-between sm:mb-16">
          <div className="inline-flex items-center gap-3 rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white shadow-sm">
              W
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-tight text-slate-950">
                WriteBand
              </p>
              <p className="text-xs text-slate-500">IELTS Writing Checker</p>
            </div>
          </div>

          <a
            href="#checker"
            className="hidden items-center rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white sm:inline-flex"
          >
            Try the demo
          </a>
        </header>

        <section className="pb-10 text-center sm:pb-12">
          <div className="space-y-8">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/90 px-4 py-2 text-xs font-medium uppercase tracking-[0.24em] text-blue-700 shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              AI-powered IELTS writing feedback
            </div>

            <div className="space-y-5">
              <h1 className="mx-auto max-w-[12ch] text-5xl font-semibold tracking-[-0.06em] text-slate-950 sm:text-6xl lg:text-7xl">
                Get Your IELTS Writing Band Score in Seconds
              </h1>
              <p className="mx-auto max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                Paste your essay and receive a polished band estimate, criterion-based
                feedback, and an improved rewrite powered by OpenAI.
              </p>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="#checker"
                className="inline-flex min-w-[180px] items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(15,23,42,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-600 active:translate-y-0 active:scale-[0.99]"
              >
                Check Essay
              </a>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-4 py-3 text-sm text-slate-600 shadow-sm backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Band score, feedback, and rewrite in one clean result view
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Trust elements"
          className="mb-8 flex flex-wrap items-center justify-center gap-3 sm:mb-10"
        >
          {trustItems.map((item) => (
            <div
              key={item}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-4 py-2 text-sm text-slate-600 shadow-sm backdrop-blur"
            >
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              {item}
            </div>
          ))}
        </section>

        <section
          aria-label="Product highlights"
          className="mb-10 grid gap-4 sm:mb-12 md:grid-cols-3"
        >
          {highlights.map((item) => (
            <article
              key={item.title}
              className="group rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)] backdrop-blur transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_20px_55px_rgba(15,23,42,0.09)]"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-500 text-sm font-semibold text-white shadow-lg shadow-blue-500/20">
                {item.title.charAt(0)}
              </div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-950">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                {item.description}
              </p>
            </article>
          ))}
        </section>

        <EssayChecker />
      </main>
    </div>
  );
}
