import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "../Logo";
import ThemeToggle from "../ThemeToggle";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-border-base bg-bg-base/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-[60px] flex items-center justify-between">
        <Link to="/" className="flex items-center group">
          <Logo size="md" />
        </Link>

        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          <Link
            className="text-sm text-text-faint hover:text-text-base transition-colors font-medium"
            to={"/login"}
          >
            Sign in
          </Link>
          <Link
            to={"/signup"}
            className="text-sm font-semibold px-4 py-2 rounded-lg bg-blue-600 hover:bg-text-base hover:text-bg-base hover:shadow-none text-white transition-all duration-150 shadow-lg shadow-blue-600/20"
          >
            Get started
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-4">
          <ThemeToggle />
          <button
            className="text-text-faint hover:text-text-base transition-colors"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border-base bg-bg-base px-6 py-5 space-y-1">
          {["Features", "Pricing"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              onClick={() => setOpen(false)}
              className="block text-sm text-text-faint hover:text-text-base py-2.5 transition-colors font-medium"
            >
              {item}
            </a>
          ))}
          <div className="pt-4 flex flex-col gap-2 border-t border-border-base">
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="w-full text-center text-sm text-text-faint hover:text-text-base py-2.5 transition-colors font-medium"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              onClick={() => setOpen(false)}
              className="w-full text-center text-sm font-semibold px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-text-base hover:text-bg-base text-white transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
