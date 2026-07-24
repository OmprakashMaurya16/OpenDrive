import { Link } from "react-router-dom";
import { ArrowRight, Lock, Users, Zap } from "lucide-react";
import { TypeAnimation } from "react-type-animation";

const badges = [
  { icon: Lock, label: "Zero-knowledge encrypted" },
  { icon: Users, label: "Share with anyone" },
  { icon: Zap, label: "Global CDN" },
];

const stats = [
  { value: "10M+", label: "Files stored" },
  { value: "50K+", label: "Active users" },
  { value: "99.9%", label: "Uptime" },
];

export default function Hero() {

  return (
    <section className="relative pt-36 pb-28 px-6 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-blue-600/[0.07] rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-16 items-start lg:items-center">
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border-base bg-bg-hover mb-8">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              <span className="text-text-muted text-xs font-medium">
                Now in public beta
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] mb-6 animate-fade-in-up">
              <span className="text-text-base">Cloud storage</span>
              <br />
              <TypeAnimation
                sequence={[
                  "done right.", 2000,
                  "done securely.", 2000,
                  "done fast.", 2000,
                  "done simply.", 2000,
                ]}
                wrapper="span"
                cursor={false}
                speed={50}
                repeat={Infinity}
                className="text-blue-500"
              />
            </h1>

            <p className="text-text-faint text-lg leading-relaxed max-w-md mb-10 animate-fade-in-up delay-100">
              Secure, fast, and beautifully simple. Store your files, share with
              your team, and access everything from anywhere.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-14 animate-fade-in-up delay-200">
              <Link
                to="/signup"
                className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all duration-150 shadow-xl shadow-blue-600/25"
              >
                Start for free
                <ArrowRight
                  size={15}
                  className="group-hover:translate-x-0.5 transition-transform duration-150"
                />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-border-base text-text-muted hover:text-bg-base hover:border-text-base hover:bg-text-base font-semibold text-sm transition-all duration-150"
              >
                See features
              </a>
            </div>

            <div className="flex flex-wrap gap-4">
              {badges.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 text-text-faint text-xs font-medium"
                >
                  <Icon size={12} className="text-blue-500/70" />
                  {label}
                </div>
              ))}
            </div>
          </div>

          <div className="w-full lg:w-[460px] shrink-0 animate-fade-in delay-300">
            <div className="relative rounded-2xl border border-border-strong bg-bg-input overflow-hidden shadow-2xl shadow-black/10 dark:shadow-black/30">
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border-base bg-bg-surface">
                <div className="w-2.5 h-2.5 rounded-full bg-bg-hover" />
                <div className="w-2.5 h-2.5 rounded-full bg-bg-hover" />
                <div className="w-2.5 h-2.5 rounded-full bg-bg-hover" />
                <div className="ml-3 flex-1 h-5 rounded-md bg-bg-hover max-w-[180px]" />
              </div>

              <div className="flex">
                <div className="w-40 border-r border-border-base p-4 hidden sm:block">
                  <div className="text-text-faint text-[10px] uppercase tracking-widest font-semibold mb-3">
                    My Drive
                  </div>
                  {["All Files", "Shared", "Starred", "Trash"].map(
                    (item, i) => (
                      <div
                        key={item}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs mb-0.5 font-medium cursor-pointer ${i === 0 ? "bg-blue-600/15 text-blue-400" : "text-text-faint hover:text-text-muted"}`}
                      >
                        <div
                          className={`w-1 h-1 rounded-full ${i === 0 ? "bg-blue-400" : "bg-gray-300 dark:bg-white/15"}`}
                        />
                        {item}
                      </div>
                    ),
                  )}
                  <div className="mt-6 pt-4 border-t border-border-base">
                    <div className="text-text-faint text-[10px] mb-2">
                      Storage
                    </div>
                    <div className="h-1 bg-black/[0.06] dark:bg-white/[0.06] rounded-full overflow-hidden">
                      <div className="h-full w-[28%] bg-gradient-to-r from-blue-600 to-blue-400 rounded-full" />
                    </div>
                    <div className="text-text-faint text-[10px] mt-1.5">
                      3 GB of 10 GB used
                    </div>
                  </div>
                </div>

                <div className="flex-1 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-text-muted text-xs font-semibold">
                      All Files
                    </span>
                    <div className="flex gap-1.5">
                      <div className="w-16 h-5 rounded bg-bg-hover" />
                      <div className="w-5 h-5 rounded bg-blue-600/25" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { name: "Design", emoji: "🎨", color: "#3b82f6" },
                      { name: "Docs", emoji: "📄", color: "#8b5cf6" },
                      { name: "Photos", emoji: "🖼️", color: "#ec4899" },
                      { name: "Videos", emoji: "🎬", color: "#f59e0b" },
                      { name: "report.pdf", emoji: "📊", color: "#10b981" },
                      { name: "archive.zip", emoji: "📦", color: "#6b7280" },
                    ].map((f) => (
                      <div
                        key={f.name}
                        className="bg-bg-input border border-border-base rounded-xl p-3 hover:bg-bg-hover transition-colors cursor-pointer"
                      >
                        <div className="text-lg mb-1.5">{f.emoji}</div>
                        <div className="text-text-faint text-[10px] truncate font-medium">
                          {f.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 pt-10 border-t border-border-base grid grid-cols-3 gap-6 max-w-sm">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="text-xl font-bold text-text-base">{s.value}</div>
              <div className="text-xs text-text-faint mt-0.5 font-medium">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
