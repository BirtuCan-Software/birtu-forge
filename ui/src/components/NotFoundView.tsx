import { FC } from "react";
import {
  Compass,
  LayoutDashboard,
  FileText,
  BookOpen,
  Award,
  Search,
  ArrowLeft,
  Shield,
  HelpCircle,
} from "lucide-react";
import { useAppStore } from "../stores/useAppStore";

interface NotFoundViewProps {
  path?: string;
}

export const NotFoundView: FC<NotFoundViewProps> = ({ path }) => {
  const { navigate, setCommandPaletteOpen, activeRole } = useAppStore();

  const currentPath = path || window.location.hash.replace("#", "") || "/unknown";

  const quickLinks = [
    {
      title: "Engineering Dashboard",
      desc: "Overview of research, active schedules, and metrics.",
      route: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Research Proposals",
      desc: "Browse, create, or review technical proposals.",
      route: "/proposals",
      icon: FileText,
    },
    {
      title: "Knowledge Library",
      desc: "Explore documentation, papers, and slide decks.",
      route: "/library",
      icon: BookOpen,
    },
    {
      title: "Competency Matrix",
      desc: "Track technical mastery across 16 categories.",
      route: "/competency/me",
      icon: Award,
    },
  ];

  if (activeRole === "admin") {
    quickLinks.push({
      title: "User Account Governance",
      desc: "Manage user roles, credentials, and access control.",
      route: "/admin/users",
      icon: Shield,
    });
  }

  return (
    <div className="min-h-screen w-full bg-[var(--surface-0)] text-[var(--text-primary)] flex flex-col justify-between p-6 sm:p-10 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[var(--tangelo-500)]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Branding */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[var(--tangelo-500)] to-[var(--tangelo-700)] flex items-center justify-center text-[var(--text-on-tangelo)] font-black text-base shadow-lg shadow-[var(--tangelo-500)]/20">
            B
          </div>
          <div>
            <span className="font-extrabold text-sm tracking-tight text-[var(--text-primary)] block">
              Birtucan Platform
            </span>
            <span className="font-mono-data text-[10px] text-[var(--text-tertiary)] block">
              SYSTEM DISPATCH 404
            </span>
          </div>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="text-xs font-mono-data font-bold text-[var(--text-secondary)] hover:text-[var(--tangelo-500)] transition-colors cursor-pointer"
        >
          Back to Dashboard →
        </button>
      </div>

      {/* Main 404 Center Card */}
      <div className="w-full max-w-4xl mx-auto py-12 flex flex-col items-center text-center space-y-10 z-10">
        {/* Visual Header */}
        <div className="relative space-y-4">
          <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--tangelo-500)] shadow-2xl relative">
            <Compass className="h-12 w-12 animate-pulse" />
          </div>

          <div className="space-y-2">
            <div className="inline-block px-3 py-1 rounded-full bg-[var(--tangelo-500)]/10 border border-[var(--tangelo-500)]/20 text-[var(--tangelo-500)] text-xs font-mono-data font-bold uppercase tracking-wider">
              Error 404 • Resource Not Found
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Lost in the Engineering Grid?
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-lg mx-auto leading-relaxed">
              The requested path{" "}
              <code className="px-2 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border-subtle)] font-mono-data text-xs text-[var(--tangelo-500)] font-semibold">
                {currentPath}
              </code>{" "}
              does not exist, has been relocated, or is restricted in your current view.
            </p>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-[var(--text-on-tangelo)] font-bold text-xs shadow-xl shadow-[var(--tangelo-500)]/25 transition-all cursor-pointer"
          >
            <LayoutDashboard className="h-4 w-4" />
            Back to Dashboard
          </button>

          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-xs transition-all cursor-pointer"
          >
            <Search className="h-4 w-4 text-[var(--tangelo-500)]" />
            Search System (Cmd + K)
          </button>

          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>

        {/* Suggested Quick Links Grid */}
        <div className="w-full space-y-4 pt-8 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-center gap-2 text-xs font-mono-data text-[var(--text-tertiary)] uppercase tracking-wider">
            <HelpCircle className="h-4 w-4 text-[var(--tangelo-500)]" />
            <span>Recommended System Destinations</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.route}
                  onClick={() => navigate(item.route)}
                  className="p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] hover:border-[var(--tangelo-500)]/50 hover:bg-[var(--surface-2)] transition-all cursor-pointer group space-y-2 shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-[var(--surface-2)] group-hover:bg-[var(--tangelo-500)]/10 text-[var(--text-secondary)] group-hover:text-[var(--tangelo-500)] transition-colors">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--tangelo-500)] transition-colors">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-tertiary)] leading-snug">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-5xl mx-auto text-center text-xs text-[var(--text-tertiary)] font-mono-data z-10">
        © 2026 Birtucan Software • Internal Research Infrastructure
      </div>
    </div>
  );
};
