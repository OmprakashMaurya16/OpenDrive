import { useState, useRef, useEffect } from "react";
import {
  User,
  LogOut,
  Settings,
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function UserProfile() {
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { logout, user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");

  const dropdownRef = useRef(null);

  const handleLogout = () => {
    navigate("/");
    setTimeout(() => {
      logout();
    }, 10);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError("");
    setSaveSuccess(false);
    setSaveLoading(true);
    try {
      const updates = { name, email };
      if (password) updates.password = password;
      await updateProfile(updates);
      setPassword("");
      setSaveSuccess(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setSaveSuccess(false);
      }, 1200);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaveLoading(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  const initials = name
    ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-600/25 hover:ring-2 hover:ring-blue-500/50 transition-all focus:outline-none flex items-center justify-center select-none"
      >
        {initials}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-bg-surface border border-border-strong rounded-2xl shadow-2xl overflow-hidden z-40 animate-zoom-in">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />

          <div className="p-3 flex items-center gap-3 border-b border-border-base">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold shrink-0 select-none">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-base truncate">{name || "User"}</p>
              <p className="text-xs text-text-faint truncate">{email}</p>
            </div>
          </div>

          <div className="p-1.5">
            <button
              onClick={() => { setIsModalOpen(true); setIsOpen(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-text-muted hover:text-text-base hover:bg-bg-hover rounded-xl transition-colors group"
            >
              <Settings size={15} className="group-hover:rotate-45 transition-transform duration-300" />
              <span className="flex-1 text-left">Manage Account</span>
              <ChevronRight size={13} className="text-text-faint" />
            </button>
            <div className="my-1 h-px bg-border-base mx-2" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div className="bg-bg-surface border border-border-strong w-full max-w-[420px] rounded-2xl shadow-2xl relative overflow-y-auto max-h-[min(600px,90vh)] animate-zoom-in">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />

            <div className="sticky top-0 z-10 bg-bg-surface border-b border-border-base px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600/10 flex items-center justify-center">
                  <Settings size={15} className="text-blue-400" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-text-base leading-none">Manage Account</h2>
                  <p className="text-[11px] text-text-faint mt-0.5">Update your profile details</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-text-faint hover:text-text-base transition-colors p-1.5 rounded-lg hover:bg-bg-hover"
              >
                <X size={17} />
              </button>
            </div>

            <div className="px-5 py-3 flex items-center gap-3 bg-bg-hover/50 border-b border-border-base">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm shrink-0 select-none">
                {initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-text-base">{name || "User"}</p>
                <p className="text-xs text-text-faint">{email}</p>
              </div>
            </div>

            <form onSubmit={handleSave} className="px-5 py-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Full Name</label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint group-focus-within:text-blue-400 transition-colors pointer-events-none">
                    <User size={15} />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full bg-bg-input border border-border-strong rounded-xl px-4 py-2.5 pl-9 text-sm text-text-base placeholder:text-text-faint focus:outline-none focus:border-blue-500 focus:bg-bg-input-focus transition-all duration-200"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Email Address</label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint group-focus-within:text-blue-400 transition-colors pointer-events-none">
                    <Mail size={15} />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-bg-input border border-border-strong rounded-xl px-4 py-2.5 pl-9 text-sm text-text-base placeholder:text-text-faint focus:outline-none focus:border-blue-500 focus:bg-bg-input-focus transition-all duration-200"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                  New Password <span className="normal-case text-text-faint font-normal">(optional)</span>
                </label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint group-focus-within:text-blue-400 transition-colors pointer-events-none">
                    <Lock size={15} />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave blank to keep current"
                    className="w-full bg-bg-input border border-border-strong rounded-xl px-4 py-2.5 pl-9 pr-10 text-sm text-text-base placeholder:text-text-faint focus:outline-none focus:border-blue-500 focus:bg-bg-input-focus transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-faint hover:text-text-base transition-colors"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {saveError && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20">
                  <X size={13} className="text-red-400 shrink-0" />
                  <p className="text-xs text-red-400">{saveError}</p>
                </div>
              )}

              {saveSuccess && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                  <p className="text-xs text-emerald-400">Profile updated successfully!</p>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-text-muted hover:text-text-base bg-bg-hover border border-border-base transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading || saveSuccess}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
                >
                  {saveSuccess ? (
                    <><CheckCircle2 size={14} /> Saved!</>
                  ) : saveLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
