import { FC, useState, FormEvent, ChangeEvent } from "react";
import { User, Sliders, ArrowLeft, Check, Upload, Trash2, Palette, Type, Clock, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { authService } from "../../services/api/authService";

export const SettingsView: FC = () => {
  const {
    currentUser,
    updateCurrentUser,
    personalization,
    updatePersonalization,
    navigate,
    addToast,
    toastPromise,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<"profile" | "personalization">("profile");

  // Profile Form States
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [title, setTitle] = useState(currentUser.title);
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);

  // Password Change Form States
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingProfile) return;

    setIsSubmittingProfile(true);
    try {
      await updateCurrentUser({
        name,
        email,
        title,
      });
    } catch {
      // The shared action already reports the failure.
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingPassword) return;

    if (!currentPassword) {
      addToast("error", "Please enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      addToast("error", "New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast("error", "New passwords do not match.");
      return;
    }

    setIsSubmittingPassword(true);
    try {
      await toastPromise(authService.changePassword(currentPassword, newPassword), {
        loading: "Updating password...",
        success: "Password updated successfully.",
        error: (err) => err.response?.data?.message || "Failed to update password.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      // Sileo reports the rejected action.
    } finally {
      setIsSubmittingPassword(false);
    }
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          updateCurrentUser({ avatar: reader.result }).catch(() => {});
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarRemove = () => {
    updateCurrentUser({ avatar: "" }).catch(() => {});
  };

  // Color options
  const colorOptions = [
    { id: "tangelo", label: "Tangelo Orange", color: "#FF6B1A", bg: "bg-[#FF6B1A]" },
    { id: "emerald", label: "Emerald Green", color: "#10B981", bg: "bg-[#10B981]" },
    { id: "blue", label: "Royal Blue", color: "#3B82F6", bg: "bg-[#3B82F6]" },
    { id: "purple", label: "Purple Haze", color: "#8B5CF6", bg: "bg-[#8B5CF6]" },
    { id: "crimson", label: "Crimson Red", color: "#EF4444", bg: "bg-[#EF4444]" },
  ] as const;

  // Font options
  const fontOptions = [
    { id: "sans", label: "Sans-Serif", desc: "Clean & modern (Inter)" },
    { id: "serif", label: "Elegant Serif", desc: "Classic & structured (Georgia)" },
    { id: "mono", label: "Code Monospace", desc: "Highly legible technical font (JetBrains Mono)" },
  ] as const;

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 px-0.5 sm:px-0">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>
      </div>

      <div className="space-y-1">
        <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">Settings</h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Manage your researcher profile credentials and customize your system interface preferences.
        </p>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 px-3 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all -mb-[2px] whitespace-nowrap cursor-pointer ${
            activeTab === "profile"
              ? "border-[var(--tangelo-500)] text-[var(--tangelo-500)]"
              : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          <User className="h-4 w-4" />
          Profile
        </button>
        <button
          onClick={() => setActiveTab("personalization")}
          className={`flex items-center gap-2 px-3 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all -mb-[2px] whitespace-nowrap cursor-pointer ${
            activeTab === "personalization"
              ? "border-[var(--tangelo-500)] text-[var(--tangelo-500)]"
              : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Sliders className="h-4 w-4" />
          Personalization
        </button>
      </div>

      {/* Tabs Content */}
      <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] p-3.5 sm:p-6 md:p-8 rounded-2xl shadow-xs">
        {activeTab === "profile" ? (
          <div className="space-y-4 sm:space-y-6">
            {/* Avatar management inside profile management */}
            <div>
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5 sm:mb-4">
                Profile Avatar
              </h2>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
                <img
                  src={currentUser.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250"}
                  alt={currentUser.name}
                  className="h-14 w-14 sm:h-20 sm:w-20 rounded-2xl border-2 border-[var(--tangelo-500)] object-cover bg-[var(--surface-2)] shadow-sm"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] hover:bg-[var(--tangelo-600)] transition-colors rounded-lg">
                      <Upload className="h-3.5 w-3.5" />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                    </label>
                    {currentUser.avatar && (
                      <button
                        onClick={handleAvatarRemove}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border border-[var(--border-strong)] text-red-400 hover:bg-red-500/10 hover:border-red-500/30 transition-all rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-[var(--text-tertiary)]">
                    Supported formats: JPG, PNG or WEBP. Max size 2MB.
                  </p>
                </div>
              </div>
            </div>

            <hr className="border-[var(--border-subtle)]" />

            {/* Profile fields form */}
            <form onSubmit={handleSaveProfile} className="space-y-3.5 sm:space-y-5">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Personal Credentials
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[var(--text-secondary)]">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--tangelo-500)] focus:outline-none rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[var(--text-secondary)]">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--tangelo-500)] focus:outline-none rounded-lg"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-[var(--text-secondary)]">Professional Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--tangelo-500)] focus:outline-none rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isSubmittingProfile}
                  className="w-full sm:w-auto px-5 py-2 text-xs font-bold bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] hover:bg-[var(--tangelo-600)] transition-colors rounded-lg cursor-pointer shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmittingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save Profile Changes
                </button>
              </div>
            </form>

            <hr className="border-[var(--border-subtle)]" />

            {/* Change Password Card Section */}
            <div className="space-y-3 sm:space-y-4 pt-1">
              <div>
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[var(--tangelo-500)]" />
                  Change Password
                </h2>
                <p className="text-[11px] sm:text-xs text-[var(--text-tertiary)] mt-0.5">
                  Update your password to keep your account secure.
                </p>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-3.5 bg-[var(--surface-2)]/40 border border-[var(--border-subtle)] rounded-xl p-3 sm:p-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[var(--text-secondary)]">Current Password</label>
                    <div className="relative">
                      <input
                        type={showPasswords ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--tangelo-500)] focus:outline-none rounded-lg pr-9"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(!showPasswords)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer p-0.5"
                      >
                        {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[var(--text-secondary)]">New Password</label>
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      required
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--tangelo-500)] focus:outline-none rounded-lg"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[var(--text-secondary)]">Confirm New Password</label>
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      required
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-[var(--surface-1)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--tangelo-500)] focus:outline-none rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                  <span className="text-[10px] sm:text-[11px] text-[var(--text-tertiary)]">
                    Password must be at least 6 characters long.
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmittingPassword}
                    className="w-full sm:w-auto px-5 py-2 text-xs font-bold bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] hover:bg-[var(--tangelo-600)] transition-colors rounded-lg shadow-xs cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmittingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {/* Color accent theme picker */}
            <div className="space-y-2.5 sm:space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
                <Palette className="h-4 w-4 text-[var(--tangelo-500)]" />
                Theme Color Accent
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Choose an accent theme color to brand links, buttons, highlight bars, and active states globally.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3 pt-1">
                {colorOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updatePersonalization({ themeColor: opt.id })}
                    className={`p-2.5 sm:p-3 border text-left flex flex-col justify-between h-20 transition-all relative rounded-xl cursor-pointer ${
                      personalization.themeColor === opt.id
                        ? "border-[var(--tangelo-500)] bg-[var(--surface-2)] shadow-xs"
                        : "border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--surface-2)]/40"
                    }`}
                  >
                    <div className={`h-3.5 w-3.5 rounded-full ${opt.bg}`} />
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{opt.label}</span>
                    {personalization.themeColor === opt.id && (
                      <Check className="h-4 w-4 text-[var(--tangelo-500)] absolute top-2 right-2" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-[var(--border-subtle)]" />

            {/* Dark Mode Theme Selection */}
            <div className="space-y-2.5 sm:space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[var(--tangelo-500)]" />
                Theme Base Mode
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Select between the standard eye-safe night-owl slate dark mode or a classic high-contrast clean light mode.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                <button
                  onClick={() => updatePersonalization({ theme: "dark" })}
                  className={`p-3 sm:p-4 border text-left flex items-center justify-between transition-all rounded-xl cursor-pointer ${
                    personalization.theme === "dark"
                      ? "border-[var(--tangelo-500)] bg-[var(--surface-2)] shadow-xs"
                      : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-[var(--text-primary)] block">Dark Mode</span>
                    <span className="text-[10px] sm:text-[11px] text-[var(--text-tertiary)]">Deep charcoal surfaces & vibrant accents</span>
                  </div>
                  {personalization.theme === "dark" && <Check className="h-4 w-4 text-[var(--tangelo-500)] shrink-0" />}
                </button>

                <button
                  onClick={() => updatePersonalization({ theme: "light" })}
                  className={`p-3 sm:p-4 border text-left flex items-center justify-between transition-all rounded-xl cursor-pointer ${
                    personalization.theme === "light"
                      ? "border-[var(--tangelo-500)] bg-[var(--surface-2)] shadow-xs"
                      : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-[var(--text-primary)] block">Light Mode</span>
                    <span className="text-[10px] sm:text-[11px] text-[var(--text-tertiary)]">Pristine white cards & deep gray typography</span>
                  </div>
                  {personalization.theme === "light" && <Check className="h-4 w-4 text-[var(--tangelo-500)] shrink-0" />}
                </button>
              </div>
            </div>

            <hr className="border-[var(--border-subtle)]" />

            {/* Font style picker */}
            <div className="space-y-2.5 sm:space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
                <Type className="h-4 w-4 text-[var(--tangelo-500)]" />
                Font Family Style
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Choose the font scale that fits your reading habits. Changes apply globally to headings and body content.
              </p>
              <div className="space-y-2 sm:space-y-3">
                {fontOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updatePersonalization({ fontStyle: opt.id })}
                    className={`w-full p-3 sm:p-4 border text-left flex items-center justify-between transition-all rounded-xl cursor-pointer ${
                      personalization.fontStyle === opt.id
                        ? "border-[var(--tangelo-500)] bg-[var(--surface-2)] shadow-xs"
                        : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-[var(--text-primary)] block">{opt.label}</span>
                      <span className="text-[10px] sm:text-[11px] text-[var(--text-tertiary)]">{opt.desc}</span>
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4">
                      <span
                        className="text-xs font-bold px-2 py-0.5 border border-[var(--border-subtle)] bg-[var(--surface-3)] rounded"
                        style={{
                          fontFamily:
                            opt.id === "sans"
                              ? "Inter, sans-serif"
                              : opt.id === "serif"
                              ? "Georgia, serif"
                              : "JetBrains Mono, monospace",
                        }}
                      >
                        Aa
                      </span>
                      {personalization.fontStyle === opt.id && (
                        <Check className="h-4 w-4 text-[var(--tangelo-500)] shrink-0" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-[var(--border-subtle)]" />

            {/* Time format picker */}
            <div className="space-y-2.5 sm:space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--tangelo-500)]" />
                Time Display Format
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Configure calendar, scheduling and presentation times to display in standard 12-hour or military 24-hour style.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                <button
                  onClick={() => updatePersonalization({ timeFormat: "12h" })}
                  className={`p-3 sm:p-4 border text-left flex items-center justify-between transition-all rounded-xl cursor-pointer ${
                    personalization.timeFormat === "12h"
                      ? "border-[var(--tangelo-500)] bg-[var(--surface-2)] shadow-xs"
                      : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-[var(--text-primary)] block">12-Hour Format</span>
                    <span className="text-[10px] sm:text-[11px] text-[var(--text-tertiary)]">Example: 02:45 PM / 09:15 AM</span>
                  </div>
                  {personalization.timeFormat === "12h" && <Check className="h-4 w-4 text-[var(--tangelo-500)] shrink-0" />}
                </button>

                <button
                  onClick={() => updatePersonalization({ timeFormat: "24h" })}
                  className={`p-3 sm:p-4 border text-left flex items-center justify-between transition-all rounded-xl cursor-pointer ${
                    personalization.timeFormat === "24h"
                      ? "border-[var(--tangelo-500)] bg-[var(--surface-2)] shadow-xs"
                      : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-[var(--text-primary)] block">24-Hour Format</span>
                    <span className="text-[10px] sm:text-[11px] text-[var(--text-tertiary)]">Example: 14:45 / 09:15</span>
                  </div>
                  {personalization.timeFormat === "24h" && <Check className="h-4 w-4 text-[var(--tangelo-500)] shrink-0" />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
