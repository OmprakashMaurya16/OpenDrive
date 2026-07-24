import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    sub: "per month",
    tagline: "For personal use",
    storage: "10 GB",
    users: "1 user",
    features: [
      "Public file sharing",
      "Basic version history",
      "Community support",
    ],
    cta: "Get started",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$12",
    sub: "per month",
    tagline: "For power users & creators",
    storage: "1 TB",
    users: "Up to 3 users",
    features: [
      "Everything in Free",
      "Advanced permissions",
      "30-day version history",
      "Priority email support",
    ],
    cta: "Start free trial",
    highlight: true,
  },
  {
    name: "Business",
    price: "$24",
    sub: "per month",
    tagline: "For growing teams",
    storage: "Unlimited",
    users: "Unlimited users",
    features: [
      "Everything in Pro",
      "Admin dashboard & audit logs",
      "SSO & SAML",
      "99.9% uptime SLA",
      "Dedicated account manager",
    ],
    cta: "Contact sales",
    highlight: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16">
          <p className="text-blue-500 text-xs font-semibold uppercase tracking-widest mb-4">
            Pricing
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-base tracking-tight leading-tight animate-fade-in-up">
            Simple, honest pricing.
            <br />
            <span className="text-text-faint">No surprises.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in-up delay-100">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border p-7 transition-all duration-200 ${
                plan.highlight
                  ? "bg-blue-600 border-blue-500 shadow-2xl shadow-blue-600/20"
                  : "bg-bg-input border-border-strong hover:bg-bg-input-focus"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-7">
                  <span className="text-xs font-bold px-3 py-1 bg-white text-blue-600 rounded-full shadow">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-8">
                <div
                  className={`text-xs font-bold uppercase tracking-widest mb-4 ${plan.highlight ? "text-blue-200" : "text-text-faint"}`}
                >
                  {plan.name}
                </div>
                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className={`text-4xl font-black ${plan.highlight ? "text-white" : "text-text-base"}`}>
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm font-medium ${plan.highlight ? "text-blue-200" : "text-text-faint"}`}
                  >
                    {plan.sub}
                  </span>
                </div>
                <p
                  className={`text-sm ${plan.highlight ? "text-blue-100/70" : "text-text-faint"}`}
                >
                  {plan.tagline}
                </p>
              </div>

              <div
                className={`grid grid-cols-2 gap-3 text-xs mb-7 pb-7 border-b ${plan.highlight ? "border-white/20" : "border-border-base"}`}
              >
                <div>
                  <div
                    className={`mb-0.5 ${plan.highlight ? "text-blue-200/60" : "text-text-faint"}`}
                  >
                    Storage
                  </div>
                  <div
                    className={`font-semibold ${plan.highlight ? "text-text-base" : "text-text-muted"}`}
                  >
                    {plan.storage}
                  </div>
                </div>
                <div>
                  <div
                    className={`mb-0.5 ${plan.highlight ? "text-blue-200/60" : "text-text-faint"}`}
                  >
                    Team
                  </div>
                  <div
                    className={`font-semibold ${plan.highlight ? "text-text-base" : "text-text-muted"}`}
                  >
                    {plan.users}
                  </div>
                </div>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center mt-0.5 shrink-0 ${plan.highlight ? "bg-white/20" : "bg-black/[0.06] dark:bg-white/[0.06]"}`}
                    >
                      <Check
                        size={9}
                        strokeWidth={3}
                        className={
                          plan.highlight ? "text-text-base" : "text-blue-400"
                        }
                      />
                    </div>
                    <span
                      className={
                        plan.highlight ? "text-blue-50/80" : "text-text-faint"
                      }
                    >
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                to="/signup"
                className={`block text-center text-sm font-semibold py-3 rounded-xl transition-all duration-150 ${
                  plan.highlight
                    ? "bg-white text-blue-600 hover:bg-blue-50"
                    : "bg-bg-hover text-text-base hover:text-bg-base hover:bg-text-base hover:border-text-base border border-border-strong"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
