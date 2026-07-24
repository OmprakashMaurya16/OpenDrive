import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, Mail, ArrowRight, User, Lock, ArrowLeft } from "lucide-react";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";

const SignUp = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { register, isSignedIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isSignedIn) {
      navigate("/dashboard", { replace: true });
    }
  }, [isSignedIn, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-bg-base text-text-base overflow-hidden p-4">
      <Link
        to="/" 
        className="absolute top-6 left-6 z-20 flex items-center gap-2 p-2 sm:px-4 sm:py-2 rounded-full bg-bg-surface border border-border-base text-text-muted hover:text-text-base hover:bg-bg-hover transition-all backdrop-blur-md"
      >
        <ArrowLeft size={18} />
        <span className="hidden sm:inline text-sm font-medium">Back</span>
      </Link>

      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-[600px] h-[400px] bg-blue-600/[0.08] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/[0.05] rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-[420px] relative z-10 my-4">
        <div className="flex justify-center mb-6">
          <Link to="/" className="group transition-transform hover:scale-105">
            <Logo size="md" />
          </Link>
        </div>

        <div className="bg-bg-surface border border-border-base backdrop-blur-xl rounded-2xl p-6 shadow-2xl shadow-black/5 dark:shadow-black/30 relative overflow-hidden animate-zoom-in">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
          
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold tracking-tight mb-1">Create an account</h1>
            <p className="text-text-faint text-xs">Join OpenDrive and start collaborating</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-text-muted uppercase tracking-wider">Full name</label>
              <div className="relative group">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-bg-input border border-border-strong rounded-lg px-3 py-2 text-sm text-text-base placeholder:text-text-faint focus:outline-none focus:border-blue-500 focus:bg-bg-input-focus transition-all duration-200"
                  required
                />
                <div className="absolute right-2.5 top-2.5 text-text-faint group-focus-within:text-blue-400 transition-colors">
                  <User size={16} />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-medium text-text-muted uppercase tracking-wider">Email address</label>
              <div className="relative group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-bg-input border border-border-strong rounded-lg px-3 py-2 text-sm text-text-base placeholder:text-text-faint focus:outline-none focus:border-blue-500 focus:bg-bg-input-focus transition-all duration-200"
                  required
                />
                <div className="absolute right-2.5 top-2.5 text-text-faint group-focus-within:text-blue-400 transition-colors">
                  <Mail size={16} />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-medium text-text-muted uppercase tracking-wider">Password</label>
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full bg-bg-input border border-border-strong rounded-lg px-3 py-2 text-sm text-text-base placeholder:text-text-faint focus:outline-none focus:border-blue-500 focus:bg-bg-input-focus transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 text-text-faint hover:text-text-base group-focus-within:text-blue-400 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-400 text-center -mt-1">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 mt-2 text-sm transition-all duration-200 overflow-hidden shadow-lg shadow-blue-600/20"
            >
              <span className="relative z-10 flex items-center gap-2">
                {loading ? "Creating account..." : "Create account"}
                {!loading && <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />}
              </span>
              <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out" />
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-border-base text-center">
            <p className="text-xs text-text-faint">
              Already have an account?{" "}
              <Link to="/login" className="text-text-base hover:text-blue-400 font-medium transition-colors">
                Sign in instead
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-center items-center gap-2 text-text-faint text-[10px] font-medium">
          <Lock size={12} /> Secure, end-to-end encrypted
        </div>
      </div>
    </div>
  );
};

export default SignUp;
