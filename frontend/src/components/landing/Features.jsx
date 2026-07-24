import { ShieldCheck, Users, Zap, FolderSearch } from "lucide-react";

const items = [
  {
    icon: ShieldCheck,
    label: "01",
    title: "Zero-knowledge encryption",
    description:
      "Files are encrypted on your device before upload. Not even we can read your data. Your privacy is guaranteed by design.",
  },
  {
    icon: Users,
    label: "02",
    title: "Built for teams",
    description:
      "Collaborate with your team in real time. Share folders, set fine-grained permissions, or send a public link — no account needed for guests.",
  },
  {
    icon: Zap,
    label: "03",
    title: "Edge-powered speed",
    description:
      "A global CDN with 30+ edge locations ensures your files load instantly, whether you're in New York or Singapore.",
  },
  {
    icon: FolderSearch,
    label: "04",
    title: "Instant search",
    description:
      "Full-text search across your entire drive. Find files by name, content, tags, or date in milliseconds.",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
          <div>
            <p className="text-blue-500 text-xs font-semibold uppercase tracking-widest mb-4">Features</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-base tracking-tight leading-tight animate-fade-in-up">
              Everything your files need.
              <br />
              <span className="text-text-faint">Nothing they don't.</span>
            </h2>
          </div>
          <p className="text-text-faint text-sm leading-relaxed max-w-xs">
            A focused set of powerful tools — without the enterprise bloat.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-black/[0.06] dark:bg-white/[0.06] border border-border-base rounded-2xl overflow-hidden animate-fade-in-up delay-100">
          {items.map(({ icon: Icon, label, title, description }) => (
            <div key={title} className="relative bg-bg-base p-8 group hover:bg-bg-hover transition-colors duration-300">
              <div className="absolute top-8 right-8 text-text-faint opacity-30 text-4xl font-black leading-none select-none">
                {label}
              </div>
              <div className="w-10 h-10 rounded-xl bg-bg-input-focus border border-border-strong flex items-center justify-center mb-6 group-hover:bg-blue-600/10 group-hover:border-blue-500/20 transition-all duration-300">
                <Icon size={17} className="text-text-faint group-hover:text-blue-400 transition-colors duration-300" />
              </div>
              <h3 className="text-text-base font-semibold text-base mb-3 tracking-tight">{title}</h3>
              <p className="text-text-muted text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
