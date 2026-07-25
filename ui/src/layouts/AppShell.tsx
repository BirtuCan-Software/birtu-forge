import { FC, ReactNode, useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Presentation,
  GraduationCap,
  BookOpen,
  Bookmark,
  Award,
  Target,
  Trophy,
  Calendar,
  MessageSquare,
  BarChart3,
  Shield,
  Settings,
  HelpCircle,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  User,
  Check,
  X,
  Command,
  LogOut,
  Sliders,
  ShieldCheck,
  Menu,
  Sun,
  Moon,
  Trash2,
} from "lucide-react";
import { useAppStore } from "../stores/useAppStore";
import { useGlobalSearchQuery } from "../lib/hooks";
import { UserRole } from "../types";
import { ToastContainer } from "../components/Toast";
import { formatTime } from "../utils/format";
import { ProposalTourModal } from "../features/proposals/ProposalTourModal";

interface AppShellProps {
  children: ReactNode;
}

export const AppShell: FC<AppShellProps> = ({ children }) => {
  const {
    currentUser,
    activeRole,
    setActiveRole,
    activeRoute,
    navigate,
    addToast,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    deleteAllNotifications,
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    isNotificationDrawerOpen,
    setNotificationDrawerOpen,
    bookmarkedIds,
    startProposalTour,
    hasSeenProposalTour,
    setHasSeenProposalTour,
    logout,
    personalization,
    updatePersonalization,
    presentations,
    proposals,
  } = useAppStore();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationFilter, setNotificationFilter] = useState<string>("all");

  const avatarMenuRef = useRef<HTMLDivElement>(null);
  const roleMenuRef = useRef<HTMLDivElement>(null);

  // Click outside to close avatar and role dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false);
      }
      if (roleMenuRef.current && !roleMenuRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Global search query hook
  const { data: searchResults, isLoading: isSearchLoading } = useGlobalSearchQuery(searchQuery);

  // Shortcut for Command Palette & Closing on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      } else if (e.key === "Escape" && isCommandPaletteOpen) {
        e.preventDefault();
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  // Clear query on close
  useEffect(() => {
    if (!isCommandPaletteOpen) {
      setSearchQuery("");
    }
  }, [isCommandPaletteOpen]);

  const hasLivePresentation = (presentations || []).some((p) => p.status === "live");
  const proposalCount = (proposals || []).length;

  const navItems = [
    { label: "Dashboard", route: "/dashboard", icon: LayoutDashboard },
    { label: "Proposals", route: "/proposals", icon: FileText, badge: proposalCount > 0 ? String(proposalCount) : undefined },
    {
      label: "Presentations",
      route: "/presentations",
      icon: Presentation,
      badge: hasLivePresentation ? "LIVE" : undefined,
    },
    { label: "Knowledge Library", route: "/library", icon: BookOpen },
    { label: "Bookmarks", route: "/bookmarks", icon: Bookmark, badge: bookmarkedIds.length > 0 ? String(bookmarkedIds.length) : undefined },
    { label: "Competency", route: "/competency/me", icon: Award },
    { label: "My Stats", route: "/stats", icon: BarChart3 },
  ];

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  const getTabUnreadCount = (type: string) => {
    if (type === "all") return (notifications || []).filter((n) => !n.read).length;
    return (notifications || []).filter((n) => n.type === type && !n.read).length;
  };

  const roles: Array<{ id: UserRole; label: string; desc: string }> = [
    { id: "researcher", label: "Researcher", desc: "Create, submit & track research proposals" },
    { id: "admin", label: "Administrator", desc: "Full privileges: review proposals, manage users & audit logs" },
  ];

  return (
    <div className="min-h-screen bg-[var(--surface-0)] text-[var(--text-primary)] flex">
      {/* Toast Notification Container */}
      <ToastContainer />

      {/* Sidebar Desktop */}
      <aside
        className={`hidden md:flex flex-col border-r border-[var(--border-subtle)] bg-[var(--surface-1)] transition-all duration-200 z-30 sticky top-0 h-screen ${
          sidebarCollapsed ? "w-16" : "w-60"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--border-subtle)]">
          <div
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
          >
            <div className="h-9 w-9 rounded-lg bg-[var(--tangelo-500)] flex items-center justify-center shrink-0 shadow-lg shadow-[var(--tangelo-500)]/20">
              <span className="font-mono-data font-bold text-lg text-[var(--text-on-tangelo)]">BF</span>
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-base tracking-tight text-[var(--text-primary)]">
                  BirtuForge
                </span>
                <span className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--tangelo-500)]">
                  Birtucan Software
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1 rounded-md text-[var(--text-tertiary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] transition-colors"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute.startsWith(item.route);

            return (
              <button
                key={item.route}
                onClick={() => {
                  navigate(item.route);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all relative group ${
                  isActive
                    ? "bg-[var(--surface-2)] text-[var(--tangelo-500)] font-semibold"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                {/* 3px Tangelo Active Indicator */}
                {isActive && (
                  <div className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[var(--tangelo-500)] rounded-r" />
                )}

                <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-[var(--tangelo-500)]" : ""}`} />

                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}

                {!sidebarCollapsed && item.badge && (
                  <span
                    className={`ml-auto px-1.5 py-0.2 rounded text-[10px] font-mono-data font-bold ${
                      item.badge === "LIVE"
                        ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] animate-pulse-live"
                        : "bg-[var(--surface-3)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Secondary Navigation Bottom */}
        <div className="p-2 border-t border-[var(--border-subtle)] space-y-0.5">
          {/* Admin Link (Only if Admin Role) */}
          {activeRole === "admin" && (
            <button
              onClick={() => navigate("/admin/users")}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeRoute.startsWith("/admin")
                  ? "bg-[var(--surface-2)] text-[var(--tangelo-500)] font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Shield className="h-4 w-4 text-[var(--tangelo-500)]" />
              {!sidebarCollapsed && <span>User Accounts</span>}
            </button>
          )}

          <button
            onClick={() => navigate("/settings")}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              activeRoute.startsWith("/settings")
                ? "bg-[var(--surface-2)] text-[var(--tangelo-500)] font-semibold"
                : "text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Settings className="h-4 w-4" />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>

          {/* User Profile Footer */}
          <div className="pt-2 mt-2 border-t border-[var(--border-subtle)] relative flex flex-col gap-1">
            <button
              onClick={() => navigate("/settings")}
              className="w-full flex items-center gap-3 p-1.5 rounded-lg hover:bg-[var(--surface-2)] transition-colors text-left"
              title={sidebarCollapsed ? "Settings" : undefined}
            >
              <img
                src={currentUser?.avatar}
                alt={currentUser?.name}
                className="h-8 w-8 rounded-full border border-[var(--border-strong)] object-cover shrink-0"
              />
              {!sidebarCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate text-[var(--text-primary)]">
                    {currentUser?.name}
                  </p>
                  <p className="text-[10px] font-mono-data uppercase text-[var(--tangelo-500)] truncate">
                    {activeRole}
                  </p>
                </div>
              )}
            </button>

            {/* Logout Button */}
            <button
              onClick={() => {
                logout();
                addToast("success", "Logged out successfully.");
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
              title="Log Out"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span>Log Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer (Left Slide-out) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Drawer Content */}
          <div className="relative flex w-full max-w-[280px] flex-col bg-[var(--surface-1)] border-r border-[var(--border-subtle)] h-full shadow-2xl z-10 transition-transform duration-300">
            {/* Brand Header */}
            <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--border-subtle)] bg-[var(--surface-2)]/30">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-[var(--tangelo-500)] flex items-center justify-center shrink-0 shadow-lg shadow-[var(--tangelo-500)]/20">
                  <span className="font-mono-data font-bold text-lg text-[var(--text-on-tangelo)]">BF</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm tracking-tight text-[var(--text-primary)]">
                    BirtuForge
                  </span>
                  <span className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--tangelo-500)]">
                    Birtucan Software
                  </span>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-md text-[var(--text-tertiary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* User Profile Info Card */}
            <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--surface-2)]/10">
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={currentUser?.avatar}
                  alt={currentUser?.name}
                  className="h-10 w-10 rounded-full border border-[var(--border-strong)] object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate text-[var(--text-primary)]">
                    {currentUser?.name}
                  </p>
                  <p className="text-[10px] text-[var(--text-tertiary)] truncate">
                    {currentUser?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Secondary Links inside Mobile Drawer */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              <span className="px-3 py-1.5 text-[9px] font-mono-data uppercase tracking-wider text-[var(--text-tertiary)] block">
                Account & Settings
              </span>
              
              <button
                onClick={() => {
                  navigate("/stats");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeRoute.startsWith("/stats")
                    ? "bg-[var(--surface-2)] text-[var(--tangelo-500)] font-semibold"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
                }`}
              >
                <User className="h-4 w-4" />
                <span>My Stats</span>
              </button>

              <button
                onClick={() => {
                  navigate("/settings");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeRoute.startsWith("/settings")
                    ? "bg-[var(--surface-2)] text-[var(--tangelo-500)] font-semibold"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
                }`}
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </button>

              {activeRole === "admin" && (
                <>
                  <div className="border-t border-[var(--border-subtle)] my-2 pt-2" />
                  <span className="px-3 py-1.5 text-[9px] font-mono-data uppercase tracking-wider text-[var(--text-tertiary)] block">
                    Management
                  </span>
                  <button
                    onClick={() => {
                      navigate("/admin/users");
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      activeRoute.startsWith("/admin")
                        ? "bg-[var(--surface-2)] text-[var(--tangelo-500)] font-semibold"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
                    }`}
                  >
                    <Shield className="h-4 w-4 text-[var(--tangelo-500)]" />
                    <span>User Accounts</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation Bar for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[var(--surface-1)] border-t border-[var(--border-subtle)] flex items-center justify-around px-2 z-40 pb-1.5 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute.startsWith(item.route);

          return (
            <button
              key={item.route}
              onClick={() => navigate(item.route)}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center relative ${
                isActive ? "text-[var(--tangelo-500)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isActive && (
                <div className="absolute top-0 left-4 right-4 h-0.5 bg-[var(--tangelo-500)] rounded-b" />
              )}
              <Icon className={`h-5 w-5 mb-0.5 ${isActive ? "text-[var(--tangelo-500)] animate-pulse-live" : ""}`} />
              <span className="text-[9px] font-medium tracking-tight truncate max-w-full px-1">
                {item.label === "Knowledge Library" ? "Library" : item.label}
              </span>
              {item.badge && (
                <span className="absolute top-1.5 right-1/2 translate-x-3.5 bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-[8px] font-mono-data font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Global Top Bar */}
        <header className="h-16 border-b border-[var(--border-subtle)] bg-[var(--surface-1)]/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Mobile Search Icon Button */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="sm:hidden p-2 rounded-lg text-[var(--text-secondary)] bg-[var(--surface-2)] border border-[var(--border-subtle)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer flex items-center justify-center"
              aria-label="Search proposals, research, quizzes..."
              title="Search"
            >
              <Search className="h-4 w-4 text-[var(--text-secondary)]" />
            </button>

            {/* Desktop Global Search Bar */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden sm:flex items-center gap-3 bg-[var(--surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg px-3 py-1.5 text-xs text-[var(--text-tertiary)] w-60 md:w-80 transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4 text-[var(--text-tertiary)]" />
              <span className="flex-1 text-left truncate">Search proposals, research, quizzes...</span>
              <kbd className="inline-flex items-center gap-0.5 rounded bg-[var(--surface-3)] px-1.5 py-0.5 text-[10px] font-mono-data text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                <Command className="h-3 w-3" /> K
              </kbd>
            </button>
          </div>

          {/* Right Top Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Switcher Toggle */}
            <button
              onClick={() => {
                const nextTheme = personalization.theme === "dark" ? "light" : "dark";
                updatePersonalization({ theme: nextTheme });
              }}
              className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
              title={`Switch to ${personalization.theme === "dark" ? "Light" : "Dark"} Mode`}
              aria-label={`Switch to ${personalization.theme === "dark" ? "Light" : "Dark"} Mode`}
            >
              {personalization.theme === "dark" ? (
                <Sun className="h-5 w-5 text-[var(--tangelo-500)] shrink-0" />
              ) : (
                <Moon className="h-5 w-5 text-[var(--tangelo-500)] shrink-0" />
              )}
            </button>

            {/* Proposal Tour & Help Button */}
            <button
              onClick={() => startProposalTour()}
              className="relative p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Proposal Creation Tour & Platform Help"
              aria-label="Proposal Creation Tour & Platform Help"
            >
              <HelpCircle className="h-5 w-5 text-[var(--tangelo-500)] shrink-0" />
              <span className="hidden xl:inline text-xs font-semibold text-[var(--text-primary)]">
                Proposal Tour
              </span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setNotificationDrawerOpen(true)}
              className="relative p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              aria-label={`Notifications (${unreadCount} unread)`}
              title={`Notifications (${unreadCount} unread)`}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--tangelo-500)] px-1 text-[10px] font-mono-data font-bold text-[var(--text-on-tangelo)] shadow-xs leading-none">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {/* Avatar with Dropdown */}
            <div className="relative" ref={avatarMenuRef}>
              <button
                onClick={() => setAvatarMenuOpen(!avatarMenuOpen)}
                className="flex items-center justify-center h-8 w-8 rounded-full border border-[var(--border-strong)] overflow-hidden focus:outline-none focus:ring-2 focus:ring-[var(--tangelo-500)] focus:ring-offset-2 transition-all"
                aria-haspopup="true"
                aria-expanded={avatarMenuOpen}
              >
                <img
                  src={currentUser?.avatar}
                  alt={currentUser?.name}
                  className="h-full w-full object-cover"
                />
              </button>

              {avatarMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl shadow-2xl p-2 z-50 space-y-1">
                  <div className="px-3 py-1.5 border-b border-[var(--border-subtle)]">
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">{currentUser?.name}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)] truncate">{currentUser?.email}</p>
                  </div>

                  <button
                    onClick={() => {
                      navigate("/stats");
                      setAvatarMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)] rounded-md flex items-center gap-2 transition-colors"
                  >
                    <User className="h-3.5 w-3.5" /> My Stats
                  </button>

                  <button
                    onClick={() => {
                      navigate("/settings");
                      setAvatarMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)] rounded-md flex items-center gap-2 transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5" /> Settings
                  </button>

                  <div className="border-t border-[var(--border-subtle)] pt-1 mt-1">
                    <button
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        logout();
                        addToast("success", "Logged out successfully.");
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-md flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content View Container */}
        <main className="flex-1 p-4 pb-24 md:p-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Notifications Drawer (400px Right Slide) */}
      {isNotificationDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setNotificationDrawerOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-[var(--surface-1)] border-l border-[var(--border-subtle)] h-full shadow-2xl flex flex-col z-10">
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-[var(--tangelo-500)]" />
                <h3 className="font-semibold text-sm text-[var(--text-primary)]">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="rounded bg-[var(--tangelo-500)]/20 px-2 py-0.5 text-xs font-mono-data text-[var(--tangelo-500)] font-bold">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              <button
                onClick={() => setNotificationDrawerOpen(false)}
                className="p-1 rounded-md text-[var(--text-tertiary)] hover:bg-[var(--surface-2)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Notification Filter Tabs */}
            <div className="flex border-b border-[var(--border-subtle)] px-2 bg-[var(--surface-2)] text-xs font-medium overflow-x-auto no-scrollbar">
              {["all", "review", "deadline", "presentation", "assessment"].map((t) => {
                const tabUnread = getTabUnreadCount(t);
                return (
                  <button
                    key={t}
                    onClick={() => setNotificationFilter(t)}
                    className={`px-2.5 py-2 border-b-2 capitalize transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
                      notificationFilter === t
                        ? "border-[var(--tangelo-500)] text-[var(--tangelo-500)] font-bold"
                        : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span>{t}</span>
                    <span
                      className={`px-1.5 py-0.2 text-[10px] font-mono-data font-bold rounded-full transition-colors ${
                        tabUnread > 0
                          ? notificationFilter === t
                            ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)]"
                            : "bg-[var(--tangelo-500)]/20 text-[var(--tangelo-500)]"
                          : "bg-[var(--surface-3)] text-[var(--text-tertiary)]"
                      }`}
                    >
                      {tabUnread}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {(() => {
                const filtered = (notifications || []).filter(
                  (n) => notificationFilter === "all" || n.type === notificationFilter
                );

                if (filtered.length === 0) {
                  return (
                    <div className="py-12 text-center text-xs text-[var(--text-tertiary)] space-y-2">
                      <Bell className="h-8 w-8 mx-auto opacity-30 text-[var(--text-tertiary)]" />
                      <p>No notifications found in this view.</p>
                    </div>
                  );
                }

                return filtered.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.link) navigate(n.link);
                      setNotificationDrawerOpen(false);
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer group relative ${
                      n.read
                        ? "bg-[var(--surface-2)]/50 border-[var(--border-subtle)] text-[var(--text-secondary)]"
                        : "bg-[var(--surface-2)] border-[var(--tangelo-500)]/30 text-[var(--text-primary)] shadow-md"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)] line-clamp-1 pr-2">
                        {n.title}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-[10px] font-mono-data text-[var(--text-tertiary)] mr-1">
                          {formatTime(n.timestamp)}
                        </span>

                        {/* Mark as read button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            markNotificationRead(n.id);
                          }}
                          disabled={n.read}
                          className={`p-1 rounded-md transition-colors ${
                            n.read
                              ? "text-[var(--text-tertiary)]/40 cursor-default"
                              : "text-[var(--tangelo-500)] hover:bg-[var(--tangelo-500)]/20 cursor-pointer"
                          }`}
                          title={n.read ? "Already marked as read" : "Mark as read"}
                          aria-label="Mark as read"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>

                        {/* Delete / Dismiss button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(n.id);
                          }}
                          className="p-1 rounded-md text-[var(--text-tertiary)] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Dismiss (Delete permanently)"
                          aria-label="Dismiss notification"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">{n.message}</p>
                  </div>
                ));
              })()}
            </div>

            <div className="p-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs gap-2 bg-[var(--surface-2)]/40">
              <button
                onClick={markAllNotificationsRead}
                disabled={(notifications || []).length === 0 || unreadCount === 0}
                className="text-[var(--tangelo-500)] hover:underline font-semibold cursor-pointer disabled:opacity-40 disabled:no-underline"
              >
                Mark all as read
              </button>

              <button
                onClick={() => {
                  deleteAllNotifications();
                  addToast("info", "All notifications permanently deleted.");
                }}
                disabled={(notifications || []).length === 0}
                className="text-red-400 hover:text-red-300 hover:underline font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:no-underline"
                title="Dismiss and delete all notifications permanently"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Dismiss All (Delete)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Command Palette Modal (Cmd+K) */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setCommandPaletteOpen(false)}
          />
          <div className="relative w-full max-w-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl p-4 z-10 space-y-4">
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-3">
              <Search className="h-5 w-5 text-[var(--tangelo-500)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type to search proposals, research, quizzes, users..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder-[var(--text-tertiary)]"
                autoFocus
              />
              <button
                onClick={() => setCommandPaletteOpen(false)}
                className="p-1 rounded text-[var(--text-tertiary)] hover:bg-[var(--surface-2)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {searchQuery.trim() === "" ? (
                <div className="space-y-2">
                  <p className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--text-tertiary)] px-1">
                    Quick Navigation
                  </p>
                  {navItems.map((item) => (
                    <div
                      key={item.route}
                      onClick={() => {
                        navigate(item.route);
                        setCommandPaletteOpen(false);
                        setSearchQuery("");
                      }}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] cursor-pointer text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <item.icon className="h-4 w-4 text-[var(--text-secondary)]" />
                        <span className="font-semibold text-[var(--text-primary)]">{item.label}</span>
                      </div>
                      <span className="text-[10px] font-mono-data text-[var(--text-tertiary)]">Go to {item.route}</span>
                    </div>
                  ))}
                </div>
              ) : isSearchLoading ? (
                <div className="py-8 text-center text-xs text-[var(--text-secondary)] flex flex-col items-center justify-center gap-2">
                  <div className="h-5 w-5 border-2 border-t-[var(--tangelo-500)] border-[var(--border-subtle)] rounded-full animate-spin" />
                  <span>Searching system...</span>
                </div>
              ) : !searchResults || searchResults.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--text-tertiary)]">
                  No matches found for "{searchQuery}".
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--text-tertiary)] px-1">
                    Search Results ({searchResults.length})
                  </p>
                  <div className="space-y-1">
                    {searchResults.map((item) => {
                      let Icon = FileText;
                      if (item.type === "library") Icon = BookOpen;
                      if (item.type === "quiz") Icon = CheckSquare;
                      if (item.type === "user") Icon = User;
                      if (item.type === "presentation") Icon = Presentation;

                      return (
                        <div
                          key={`${item.type}-${item.id}`}
                          onClick={() => {
                            navigate(item.route);
                            setCommandPaletteOpen(false);
                            setSearchQuery("");
                          }}
                          className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-[var(--surface-2)] cursor-pointer transition-colors group"
                        >
                          <div className="p-1.5 rounded-md bg-[var(--surface-2)] group-hover:bg-[var(--surface-1)] text-[var(--text-secondary)] group-hover:text-[var(--tangelo-500)] transition-colors shrink-0">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-xs text-[var(--text-primary)] group-hover:text-[var(--tangelo-500)] truncate transition-colors">
                                {item.title}
                              </span>
                              {item.category && (
                                <span className="text-[9px] font-mono-data px-1.5 py-0.5 rounded-full bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] shrink-0">
                                  {item.category}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5 truncate">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Global Proposal Creation Tour Modal */}
      <ProposalTourModal />

      {/* First-time Newcomer Welcome Floating Tour Badge */}
      {!hasSeenProposalTour && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-40 max-w-sm bg-[var(--surface-1)] border border-[var(--tangelo-500)]/40 rounded-xl p-3.5 shadow-2xl flex items-start gap-3 animate-fade-in">
          <div className="h-8 w-8 rounded-lg bg-[var(--tangelo-500)]/20 text-[var(--tangelo-500)] flex items-center justify-center shrink-0 border border-[var(--tangelo-500)]/30 mt-0.5">
            <HelpCircle className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">New to BirtuForge?</span>
              <button
                onClick={() => setHasSeenProposalTour(true)}
                className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-xs cursor-pointer"
                title="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] leading-normal">
              Take a 1-minute guided tour on how to create and submit technical research proposals.
            </p>
            <div className="pt-1 flex items-center gap-2">
              <button
                onClick={() => startProposalTour()}
                className="px-2.5 py-1 rounded-md bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold text-[10px] hover:bg-[var(--tangelo-600)] transition-colors cursor-pointer shadow-xs"
              >
                Start Tour
              </button>
              <button
                onClick={() => setHasSeenProposalTour(true)}
                className="px-2 py-1 rounded-md bg-[var(--surface-2)] text-[var(--text-secondary)] text-[10px] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
