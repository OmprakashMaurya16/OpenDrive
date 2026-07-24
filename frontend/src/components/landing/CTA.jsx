import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function CTA() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl border border-border-strong bg-gradient-to-br from-white/[0.04] to-transparent p-12 sm:p-16 text-center">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-blue-600/[0.08] rounded-full blur-[80px]" />
          </div>

          <div className="relative">
            <p className="text-blue-500 text-xs font-semibold uppercase tracking-widest mb-5">Get early access</p>
            <h2 className="text-4xl sm:text-5xl font-bold text-text-base tracking-tight leading-tight mb-5 animate-fade-in-up">
              Ready to clear
              <br />
              the noise?
            </h2>
            <p className="text-text-muted text-base leading-relaxed mb-10 max-w-md mx-auto animate-fade-in-up delay-100">
              Join 50,000+ professionals using OpenDrive to organize their work.
              Free to start, no credit card required.
            </p>

            {done ? (
              <div className="inline-flex items-center gap-2 text-blue-400 text-sm font-medium">
                <div className="w-4 h-4 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <ArrowRight size={10} />
                </div>
                You're on the list — we'll reach out soon.
              </div>
            ) : (
              <form
                onSubmit={(e) => { e.preventDefault(); if (email) setDone(true); }}
                className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto animate-fade-in-up delay-200"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 px-4 py-3 rounded-xl bg-bg-input border border-border-base text-text-base placeholder-text-faint text-sm outline-none focus:border-blue-500/60 focus:bg-bg-input-focus transition-all"
                />
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors shadow-lg shadow-blue-600/25 whitespace-nowrap"
                >
                  Get access
                </button>
              </form>
            )}

            <p className="text-text-faint text-xs mt-5">No spam. Unsubscribe anytime.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
