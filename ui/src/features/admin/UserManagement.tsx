import { FC, useState, useMemo, FormEvent, ChangeEvent } from "react";
import { 
  Users, 
  Shield, 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  Filter, 
  UserPlus, 
  AlertTriangle,
  Upload,
  User,
  Sparkles,
  Info,
  Loader2
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { useUsersQuery } from "../../lib/hooks";
import { PaginationControls } from "../../components/PaginationControls";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { UserRole, UserSummary } from "../../types";
import { Modal } from "../../components/Modal";
import { ViewModeToggle, getDefaultViewMode, ViewMode } from "../../components/ViewModeToggle";

export const UserManagement: FC = () => {
  const { 
    users, 
    currentUser, 
    createUser, 
    updateUser, 
    deleteUser, 
    addToast 
  } = useAppStore();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>(() => getDefaultViewMode("grid"));
  const limit = 5;

  const { data: usersData, isLoading } = useUsersQuery({
    page,
    limit,
    roleFilter,
    searchTerm,
  });

  const paginatedUsers = usersData?.data || [];

  const handleSearchChange = (query: string) => {
    setSearchTerm(query);
    setPage(1);
  };

  const handleRoleFilterChange = (role: "all" | UserRole) => {
    setRoleFilter(role);
    setPage(1);
  };

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "researcher" as UserRole,
    title: "",
    avatar: "",
  });

  // Statistics
  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === "admin").length;
    const researchers = users.filter((u) => u.role === "researcher").length;
    const titles = new Set(users.map((u) => u.title)).size;

    return { total, admins, researchers, titles };
  }, [users]);

  // Handlers for Form Fields
  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setFormData((prev) => ({ ...prev, avatar: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const generateRandomAvatar = () => {
    const randomId = Math.floor(Math.random() * 70);
    const generatedUrl = `https://i.pravatar.cc/150?img=${randomId}`;
    setFormData((prev) => ({ ...prev, avatar: generatedUrl }));
    addToast("info", "Generated standard random profile avatar.");
  };

  // Open Create Modal
  const openCreateModal = () => {
    setFormData({
      name: "",
      email: "",
      role: "researcher",
      title: "",
      avatar: "",
    });
    setIsCreateOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (user: UserSummary) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      avatar: user.avatar || "",
    });
    setIsEditOpen(true);
  };

  // Open Delete Modal
  const openDeleteModal = (user: UserSummary) => {
    if (user.id === currentUser.id) {
      addToast("error", "You cannot delete your own active administrator account.");
      return;
    }
    setSelectedUser(user);
    setIsDeleteOpen(true);
  };

  // Submit Create
  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!formData.name.trim() || !formData.email.trim()) {
      addToast("error", "Please provide a valid name and email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      createUser({
        name: formData.name,
        email: formData.email,
        role: formData.role,
        roles: [formData.role],
        title: formData.title || "Junior Researcher",
        avatar: formData.avatar,
      });

      addToast("success", "User account created successfully.");
      setIsCreateOpen(false);
    } catch (err) {
      addToast("error", "Failed to create user account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Edit
  const handleEditSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!selectedUser) return;

    if (!formData.name.trim() || !formData.email.trim()) {
      addToast("error", "Please provide a valid name and email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      updateUser(selectedUser.id, {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        roles: [formData.role],
        title: formData.title,
        avatar: formData.avatar,
      });

      addToast("success", "User account credentials updated.");
      setIsEditOpen(false);
      setSelectedUser(null);
    } catch (err) {
      addToast("error", "Failed to update user account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (isSubmitting) return;
    if (!selectedUser) return;

    setIsSubmitting(true);
    try {
      deleteUser(selectedUser.id);
      addToast("success", "User account deleted successfully.");
      setIsDeleteOpen(false);
      setSelectedUser(null);
    } catch (err) {
      addToast("error", "Failed to delete user account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Users className="h-6 w-6 text-[var(--tangelo-500)]" />
            User Accounts & Authentication Governance
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Complete management, creation, authorization level adjustments, and account governance.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] hover:bg-[var(--tangelo-600)] transition-all shadow-md cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          Create User Account
        </button>
      </div>

      {/* Overview Analytics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 border border-[var(--border-subtle)] bg-[var(--surface-1)]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Total User Accounts</div>
          <div className="text-2xl font-bold text-[var(--text-primary)] mt-1">{stats.total}</div>
        </div>
        <div className="p-4 border border-[var(--border-subtle)] bg-[var(--surface-1)]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Administrators</div>
          <div className="text-2xl font-bold text-[var(--tangelo-500)] mt-1">{stats.admins}</div>
        </div>
        <div className="p-4 border border-[var(--border-subtle)] bg-[var(--surface-1)]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Researchers</div>
          <div className="text-2xl font-bold text-[var(--text-primary)] mt-1">{stats.researchers}</div>
        </div>
        <div className="p-4 border border-[var(--border-subtle)] bg-[var(--surface-1)]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Unique Roles & Titles</div>
          <div className="text-2xl font-bold text-[var(--text-primary)] mt-1">{stats.titles}</div>
        </div>
      </div>

      {/* Control Filters Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 border border-[var(--border-subtle)] bg-[var(--surface-1)] rounded-xl">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-tertiary)]" />
          <input
            type="text"
            placeholder="Search accounts by name, email, professional title..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-4 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
            <span className="text-xs font-bold text-[var(--text-secondary)]">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => handleRoleFilterChange(e.target.value as any)}
              className="bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="all">All Roles</option>
              <option value="researcher">Researchers Only</option>
              <option value="admin">Administrators Only</option>
            </select>
          </div>

          <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
        </div>
      </div>

      {/* Table / Grid Results */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full p-6">
              <LoadingSkeleton type="grid" count={6} />
            </div>
          ) : paginatedUsers.length === 0 ? (
            <div className="col-span-full p-12 text-center space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)]">
              <Users className="h-12 w-12 text-[var(--text-tertiary)] mx-auto opacity-40" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">No User Accounts Found</h3>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                Your search filters didn't match any registered accounts. Try broadening your terms or clear search.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setRoleFilter("all");
                  setPage(1);
                }}
                className="px-4 py-1.5 text-xs font-bold border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-all"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            paginatedUsers.map((u) => {
              const isCurrentUser = u.id === currentUser.id;
              return (
                <div
                  key={u.id}
                  className={`p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-500)] transition-all flex flex-col justify-between space-y-4 shadow-xs ${
                    isCurrentUser ? "ring-1 ring-[var(--tangelo-500)]/40 bg-[var(--tangelo-500)]/5" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250"}
                      alt={u.name}
                      className="h-12 w-12 rounded-xl border border-[var(--border-strong)] object-cover bg-[var(--surface-2)] shrink-0"
                    />
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm text-[var(--text-primary)] truncate">{u.name}</span>
                        {isCurrentUser && (
                          <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] rounded">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] truncate">{u.title}</p>
                      <p className="text-[10px] font-mono-data text-[var(--text-tertiary)] truncate">{u.email}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded ${
                        u.role === "admin"
                          ? "bg-red-500/10 text-red-400 border border-red-500/20"
                          : "bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] border border-[var(--tangelo-500)]/20"
                      }`}
                    >
                      <Shield className="h-3 w-3" />
                      {u.role === "admin" ? "Administrator" : "Researcher"}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(u)}
                        className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] transition-all rounded-lg"
                        title="Edit User Credentials"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => openDeleteModal(u)}
                        disabled={isCurrentUser}
                        className={`p-1.5 transition-all rounded-lg ${
                          isCurrentUser
                            ? "text-[var(--text-tertiary)]/20 cursor-not-allowed"
                            : "text-red-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                        }`}
                        title={isCurrentUser ? "Self-deletion disabled" : "Permanently Delete Account"}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Table Results */
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="p-6">
              <LoadingSkeleton type="row" count={5} />
            </div>
          ) : paginatedUsers.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <Users className="h-12 w-12 text-[var(--text-tertiary)] mx-auto opacity-40" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">No User Accounts Found</h3>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                Your search filters didn't match any registered accounts. Try broadening your terms or clear search.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setRoleFilter("all");
                  setPage(1);
                }}
                className="px-4 py-1.5 text-xs font-bold border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-all"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--surface-2)] border-b border-[var(--border-subtle)] font-mono-data text-[var(--text-tertiary)] uppercase">
                  <tr>
                    <th className="p-4">User Details</th>
                    <th className="p-4">Authorization Role</th>
                    <th className="p-4">Professional Title</th>
                    <th className="p-4 text-right">Administrative Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {paginatedUsers.map((u) => {
                    const isCurrentUser = u.id === currentUser.id;
                    return (
                      <tr 
                        key={u.id} 
                        className={`hover:bg-[var(--surface-2)]/50 transition-colors ${
                          isCurrentUser ? "bg-[var(--tangelo-500)]/5" : ""
                        }`}
                      >
                        <td className="p-4 flex items-center gap-3">
                          <img 
                            src={u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250"} 
                            alt={u.name} 
                            className="h-10 w-10 rounded-xl border border-[var(--border-strong)] object-cover bg-[var(--surface-2)]"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-sm text-[var(--text-primary)]">{u.name}</span>
                              {isCurrentUser && (
                                <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)]">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono-data text-[var(--text-tertiary)]">{u.email}</div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span 
                            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                              u.role === "admin"
                                ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                : "bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] border border-[var(--tangelo-500)]/20"
                            }`}
                          >
                            <Shield className="h-3 w-3" />
                            {u.role === "admin" ? "Administrator" : "Researcher"}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-[var(--text-primary)]">{u.title}</div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button 
                              onClick={() => openEditModal(u)}
                              className="p-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] transition-all rounded-lg cursor-pointer"
                              title="Edit User Credentials"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            
                            <button 
                              onClick={() => openDeleteModal(u)}
                              disabled={isCurrentUser}
                              className={`p-2 transition-all rounded-lg ${
                                isCurrentUser 
                                  ? "text-[var(--text-tertiary)]/20 cursor-not-allowed" 
                                  : "text-red-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                              }`}
                              title={isCurrentUser ? "Self-deletion disabled" : "Permanently Delete Account"}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <PaginationControls
        currentPage={usersData?.page || 1}
        totalPages={usersData?.totalPages || 1}
        onPageChange={setPage}
        totalItems={usersData?.total || 0}
        itemsPerPage={limit}
      />

      {/* 1. CREATE USER MODAL */}
      <Modal 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
        title="Create New User Account"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-5">
          <div className="space-y-4">
            {/* Avatar Section */}
            <div className="p-4 border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--surface-3)] overflow-hidden shrink-0 flex items-center justify-center">
                  {formData.avatar ? (
                    <img src={formData.avatar} alt="Selected Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-6 w-6 text-[var(--text-tertiary)]" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">User Profile Picture</div>
                  <div className="text-[10px] text-[var(--text-tertiary)]">Upload a photo or generate a random avatar.</div>
                </div>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[10px] font-bold bg-[var(--surface-3)] hover:bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors">
                  <Upload className="h-3 w-3" />
                  Upload Photo
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </label>
                <button
                  type="button"
                  onClick={generateRandomAvatar}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[10px] font-bold border border-dashed border-[var(--tangelo-500)]/30 text-[var(--tangelo-500)] hover:bg-[var(--tangelo-500)]/5 transition-colors"
                >
                  <Sparkles className="h-3 w-3" />
                  Random AI Avatar
                </button>
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-secondary)]">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Dr. Isaac Newton"
                  className="w-full px-3 py-2 text-xs bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-secondary)]">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. isaac@research.org"
                  className="w-full px-3 py-2 text-xs bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
                />
              </div>
            </div>

            {/* Authorization Level */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">Authorization Governance Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
              >
                <option value="researcher">Researcher (Review proposals & submit research deliverables)</option>
                <option value="admin">Administrator (Complete security audit, review, edit, taxonomies, and user account management)</option>
              </select>
            </div>

            {/* Professional metadata */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">Professional Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Lead Cryptographer"
                className="w-full px-3 py-2 text-xs bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 text-xs font-bold border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] hover:bg-[var(--tangelo-600)] transition-colors shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      {/* 2. EDIT USER MODAL */}
      <Modal 
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        title="Edit User Account Credentials"
        maxWidth="lg"
      >
        <form onSubmit={handleEditSubmit} className="space-y-5">
          <div className="space-y-4">
            {/* Avatar Section */}
            <div className="p-4 border border-[var(--border-subtle)] bg-[var(--surface-2)]/40 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img 
                  src={formData.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250"} 
                  alt="Avatar" 
                  className="h-14 w-14 rounded-xl border-2 border-[var(--border-strong)] object-cover bg-[var(--surface-3)] shrink-0" 
                />
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">User Profile Picture</div>
                  <div className="text-[10px] text-[var(--text-tertiary)]">Upload a photo or generate a random avatar.</div>
                </div>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[10px] font-bold bg-[var(--surface-3)] hover:bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors">
                  <Upload className="h-3 w-3" />
                  Upload Photo
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </label>
                <button
                  type="button"
                  onClick={generateRandomAvatar}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[10px] font-bold border border-dashed border-[var(--tangelo-500)]/30 text-[var(--tangelo-500)] hover:bg-[var(--tangelo-500)]/5 transition-colors"
                >
                  <Sparkles className="h-3 w-3" />
                  Random AI Avatar
                </button>
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-secondary)]">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 text-xs bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-secondary)]">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 text-xs bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
                />
              </div>
            </div>

            {/* Authorization Level */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">Authorization Governance Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                disabled={selectedUser?.id === currentUser.id}
                className={`w-full px-3 py-2 text-xs bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)] ${
                  selectedUser?.id === currentUser.id ? "opacity-60 cursor-not-allowed" : ""
                }`}
              >
                <option value="researcher">Researcher (Review proposals & submit research deliverables)</option>
                <option value="admin">Administrator (Complete security audit, review, edit, taxonomies, and user account management)</option>
              </select>
              {selectedUser?.id === currentUser.id && (
                <p className="text-[10px] text-amber-500 flex items-center gap-1 mt-1">
                  <Info className="h-3 w-3 shrink-0" />
                  You cannot change your own governance role to avoid immediate administrative lockout.
                </p>
              )}
            </div>

            {/* Professional metadata */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">Professional Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs bg-[var(--surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] outline-none focus:border-[var(--tangelo-500)]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsEditOpen(false)}
              className="px-4 py-2 text-xs font-bold border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] hover:bg-[var(--tangelo-600)] transition-colors shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Credentials
            </button>
          </div>
        </form>
      </Modal>

      {/* 3. CONFIRM DELETE MODAL */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Permanently Delete User Account"
        maxWidth="md"
      >
        <div className="space-y-5">
          <div className="flex gap-4 p-4 border border-red-500/20 bg-red-500/5">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-red-400">Critical Action Warning</h4>
              <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                You are about to permanently delete the account of <strong className="text-[var(--text-primary)]">{selectedUser?.name}</strong>.
                This action is irreversible and will remove all their system credentials, though their published research proposals will be archived for historic auditing.
              </p>
            </div>
          </div>

          <div className="text-xs text-[var(--text-secondary)]">
            Are you absolutely sure you want to proceed with deleting <span className="font-bold text-[var(--text-primary)]">{selectedUser?.name}</span> ({selectedUser?.email})?
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsDeleteOpen(false)}
              className="px-4 py-2 text-xs font-bold border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmDelete}
              className="px-5 py-2 text-xs font-bold bg-red-500 text-white hover:bg-red-600 transition-colors shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Confirm Account Deletion
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
