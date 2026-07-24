import { Link } from "react-router-dom";
import Logo from "../Logo";

export default function Footer() {
  return (
    <footer className="border-t border-border-base py-10 px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-2.5">
          <Logo size="sm" />
          <span className="text-white/10 text-sm">·</span>
          <span className="text-text-faint text-xs">© 2026</span>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-x-7 gap-y-2">
          {["Terms", "Privacy", "Security", "Status"].map((label) => (
            <a
              key={label}
              href="#"
              className="text-xs text-text-faint hover:text-text-muted transition-colors font-medium"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
