import { FC, useState, FormEvent } from "react";
import { useAppStore } from "../../stores/useAppStore";
import { Shield, Lock, Mail, ArrowRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const LoginPage: FC = () => {
  const { navigate, addToast, users, updateCurrentUser, setActiveRole } = useAppStore();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // Simulate network latency for a premium feel
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // Basic validation
    if (!email || !password) {
      setError("Please provide both email and password.");
      setIsSubmitting(false);
      return;
    }

    // User routing logic
    const normalizedEmail = email.toLowerCase();
    const isAdmin = normalizedEmail === "admin@admin.com";
    
    // Check if user exists in seed data to preserve their existing profile if applicable
    const existingUser = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    const targetUser = existingUser ? { 
      ...existingUser, 
      role: (isAdmin ? "admin" : "researcher") as any 
    } : {
      id: isAdmin ? "admin-session" : `user-${Date.now()}`,
      name: isAdmin ? "System Administrator" : email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1),
      email: normalizedEmail,
      role: (isAdmin ? "admin" : "researcher") as any,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${normalizedEmail}`,
      status: "active",
      lastActive: new Date().toISOString(),
      bio: "Automated session profile",
      department: isAdmin ? "Governance" : "Field Research",
      joinedDate: "2024-01-01"
    };

    updateCurrentUser(targetUser as any);
    setActiveRole(targetUser.role);
    addToast("success", `Welcome back, ${targetUser.name}`);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen w-full bg-[var(--surface-1)] flex items-center justify-center p-8 md:p-12 selection:bg-[var(--tangelo-500)] selection:text-white">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-[var(--tangelo-500)]/5 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-[var(--tangelo-500)]/5 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[420px] relative py-12"
      >
        {/* Branding */}
        <div className="flex flex-col items-center mb-12">
          <div className="h-16 w-16 bg-[var(--tangelo-500)] rounded-2xl flex items-center justify-center shadow-2xl shadow-[var(--tangelo-500)]/20 mb-6 group cursor-default">
            <Shield className="h-8 w-8 text-white transition-transform duration-500 group-hover:scale-110" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] mb-2 text-center">
            Assessment Portal
          </h1>
          <p className="text-[var(--text-tertiary)] text-sm font-medium tracking-wide uppercase">
            Management & Governance Framework
          </p>
        </div>

        {/* Login Form Card */}
        <div className="bg-[var(--surface-2)] border border-[var(--border-subtle)] p-8 md:p-10 rounded-[24px] shadow-xl shadow-black/5">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.1em] ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] group-focus-within:text-[var(--tangelo-500)] transition-colors">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@assessment.com"
                  className="w-full h-12 bg-[var(--surface-1)] border border-[var(--border-strong)] rounded-xl pl-11 pr-4 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--tangelo-500)]/20 focus:border-[var(--tangelo-500)] transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.1em]">
                  Password
                </label>
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] group-focus-within:text-[var(--tangelo-500)] transition-colors">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 bg-[var(--surface-1)] border border-[var(--border-strong)] rounded-xl pl-11 pr-4 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--tangelo-500)]/20 focus:border-[var(--tangelo-500)] transition-all"
                  required
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-500 text-[11px] font-bold p-3 rounded-lg text-center"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-[var(--tangelo-500)]/20"
            >
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Info */}
        <div className="mt-8 flex flex-col items-center gap-4">
          <p className="text-[var(--text-tertiary)] text-[11px] text-center max-w-[280px] leading-relaxed">
            Authorized personnel only. All access is logged and subject to monitoring.
          </p>
          <div className="h-px w-8 bg-[var(--border-subtle)]" />
          <div className="flex gap-6">
            <span className="text-[10px] font-mono-data text-[var(--text-tertiary)] uppercase tracking-wider">Production v2.4</span>
            <span className="text-[10px] font-mono-data text-[var(--text-tertiary)] uppercase tracking-wider">Secure Access</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
