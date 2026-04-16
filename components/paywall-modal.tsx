type PaywallModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const plans = [
  {
    name: "Starter Pack",
    price: "$5",
    detail: "10 checks",
    description: "Best for one-off prep sessions and quick essay reviews.",
  },
  {
    name: "Unlimited",
    price: "$10",
    detail: "/ month",
    description: "Unlimited essay checks for ongoing IELTS prep and rewrites.",
  },
] as const;

export default function PaywallModal({ isOpen, onClose }: PaywallModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_30px_90px_rgba(15,23,42,0.24)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.18),transparent_60%),radial-gradient(circle_at_80%_20%,rgba(168,85,247,0.12),transparent_35%)]" />

        <div className="relative p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">
                Free limit reached
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                You&apos;ve used your free checks
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                Unlock more essay reviews, Band 8 rewrites, and unlimited practice with
                a simple upgrade.
              </p>
            </div>

            <button
              aria-label="Close paywall"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition duration-200 hover:border-slate-300 hover:text-slate-700"
              onClick={onClose}
              type="button"
            >
              X
            </button>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {plans.map((plan, index) => (
              <article
                key={plan.name}
                className={`rounded-[24px] border p-6 shadow-sm ${
                  index === 1
                    ? "border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50"
                    : "border-slate-200 bg-slate-50/70"
                }`}
              >
                <p className="text-sm font-semibold text-slate-950">{plan.name}</p>
                <div className="mt-4 flex items-end gap-2">
                  <span className="text-4xl font-semibold tracking-[-0.05em] text-slate-950">
                    {plan.price}
                  </span>
                  <span className="pb-1 text-sm text-slate-500">{plan.detail}</span>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {plan.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(15,23,42,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-600"
              href="mailto:hello@writeband.app?subject=Unlock%20Access"
            >
              Unlock Access
            </a>
            <button
              className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition duration-200 hover:border-slate-300 hover:bg-slate-50"
              onClick={onClose}
              type="button"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
