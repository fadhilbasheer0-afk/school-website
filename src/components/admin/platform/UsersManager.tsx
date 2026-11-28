"use client";

import React, { useState, useTransition } from "react";
import {
  Users,
  UserPlus,
  Shield,
  CheckCircle2,
  XCircle,
  KeyRound,
  Trash2,
  Lock,
  Building,
  Mail,
  Loader2,
  X,
  AlertTriangle,
} from "lucide-react";
import {
  createSchoolAdmin,
  deleteUser,
  toggleUserActive,
  updateUserPassword,
} from "@/lib/admin/actions/platform";
import { useToast } from "@/components/admin/ui";

export interface UserItem {
  id: string;
  email: string;
  fullName: string | null;
  role: string;
  schoolId: string | null;
  schoolName: string;
  isPlatformAdmin: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface SchoolOption {
  id: string;
  name: string;
}

export const UsersManager: React.FC<{
  initialUsers: UserItem[];
  schools: SchoolOption[];
}> = ({ initialUsers, schools }) => {
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  // Modal states
  const [passwordUser, setPasswordUser] = useState<UserItem | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [deletingUser, setDeletingUser] = useState<UserItem | null>(null);

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.email.toLowerCase().includes(q) ||
      (u.fullName && u.fullName.toLowerCase().includes(q)) ||
      u.schoolName.toLowerCase().includes(q)
    );
  });

  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    startTransition(async () => {
      const res = await createSchoolAdmin(fd);
      if (res.ok) {
        toast("Administrator account provisioned successfully!", "success");
        form.reset();
        const email = String(fd.get("email")).toLowerCase();
        const fullName = String(fd.get("fullName")) || "School Administrator";
        const schoolId = String(fd.get("schoolId")) || null;
        const school = schools.find((s) => s.id === schoolId);

        const newUser: UserItem = {
          id: res.data?.userId || `user-${Date.now()}`,
          email,
          fullName,
          role: "admin",
          schoolId,
          schoolName: school ? school.name : "Platform / Unassigned",
          isPlatformAdmin: false,
          isActive: true,
          createdAt: new Date().toISOString(),
        };

        setUsers((prev) => [newUser, ...prev.filter((u) => u.email !== email)]);
      } else {
        toast(res.error || "Failed to create administrator.", "error");
      }
    });
  };

  const handleToggleActive = (user: UserItem) => {
    if (user.isPlatformAdmin) {
      toast("Cannot deactivate the platform super admin account.", "error");
      return;
    }

    startTransition(async () => {
      const res = await toggleUserActive(user.id, user.isActive);
      if (res.ok) {
        toast(
          `User account ${user.isActive ? "deactivated" : "activated"} successfully.`,
          "success"
        );
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, isActive: !u.isActive } : u))
        );
      } else {
        toast(res.error || "Failed to toggle user status.", "error");
      }
    });
  };

  const handleDeleteConfirm = () => {
    if (!deletingUser) return;
    const target = deletingUser;

    startTransition(async () => {
      const res = await deleteUser(target.id);
      if (res.ok) {
        toast("User deleted permanently.", "success");
        setUsers((prev) => prev.filter((u) => u.id !== target.id));
        setDeletingUser(null);
      } else {
        toast(res.error || "Failed to delete user.", "error");
      }
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordUser || !newPassword) return;

    startTransition(async () => {
      const res = await updateUserPassword(passwordUser.id, newPassword);
      if (res.ok) {
        toast("Password updated successfully!", "success");
        setPasswordUser(null);
        setNewPassword("");
      } else {
        toast(res.error || "Failed to update password.", "error");
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-800">
        <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
          <Users className="w-7 h-7 text-amber-500" />
          <span>Users & School Administrators</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Create, manage, and assign administrators for your schools with full content editing permissions.
        </p>
      </div>

      {/* Create School Admin Form */}
      <div className="bg-slate-950 border border-slate-800 p-6 md:p-8 rounded-2xl shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <UserPlus className="w-4 h-4" />
            <span>Create School Administrator</span>
          </h2>
          <span className="text-[11px] font-medium text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
            Full Website Management Permissions
          </span>
        </div>

        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                placeholder="e.g. John Doe"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>Email Address (Gmail) *</span>
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="admin@school.com"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            {/* Password right after Gmail */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Password *</span>
              </label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                placeholder="Min 6 characters"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>Assigned Institution (School) *</span>
              </label>
              <select
                name="schoolId"
                required
                className="w-full px-3.5 py-2.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                <option value="">Select a school...</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <button
                type="submit"
                disabled={isPending}
                className="w-full py-2.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span>Create School Admin</span>
              </button>
            </div>
          </div>

          <div className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-xl text-[11px] text-slate-400 leading-relaxed">
            <strong className="text-slate-300">How School Admin Access Works:</strong> The created user can sign in at <code className="text-amber-400 bg-slate-950 px-1.5 py-0.5 rounded font-mono">/admin/login</code>. They get direct access to customize their assigned school's homepage, navigation, custom pages, branding, faculty, facilities, admissions, and content, but have zero access to platform super admin settings.
          </div>
        </form>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or institution..."
          className="w-full max-w-sm px-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
        />
        <span className="text-xs text-slate-400 font-medium">
          {filteredUsers.length} user{filteredUsers.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Users Directory Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-900/60 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">Administrator</th>
              <th className="px-6 py-4">Assigned Institution</th>
              <th className="px-6 py-4">Role & Level</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredUsers.map((u) => (
              <tr key={u.id} className="hover:bg-slate-900/40 transition-colors">
                <td className="px-6 py-4 font-semibold text-white">
                  <div className="flex flex-col">
                    <span>{u.fullName || "Administrator"}</span>
                    <span className="text-xs text-slate-400 font-normal">{u.email}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-300 font-medium">{u.schoolName}</td>
                <td className="px-6 py-4">
                  {u.isPlatformAdmin ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <Shield className="w-3.5 h-3.5" />
                      Platform Super Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Building className="w-3.5 h-3.5" />
                      School Admin
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {u.isActive ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                      <XCircle className="w-3.5 h-3.5 text-rose-500" />
                      Suspended
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setPasswordUser(u)}
                      title="Set New Password"
                      className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition-colors"
                    >
                      <KeyRound className="w-4 h-4" />
                    </button>

                    {!u.isPlatformAdmin && (
                      <>
                        <button
                          onClick={() => handleToggleActive(u)}
                          title={u.isActive ? "Suspend Account" : "Activate Account"}
                          className={`px-2 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                            u.isActive
                              ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400"
                              : "bg-emerald-950/40 border-emerald-800/40 text-emerald-400"
                          }`}
                        >
                          {u.isActive ? "Suspend" : "Activate"}
                        </button>

                        <button
                          onClick={() => setDeletingUser(u)}
                          title="Delete User"
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-slate-500 text-sm">
                  No administrators match the search criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Set Password Modal */}
      {passwordUser && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => {
                setPasswordUser(null);
                setNewPassword("");
              }}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-amber-500" />
              <span>Update Password</span>
            </h2>
            <p className="text-xs text-slate-400 mb-5">
              Set a new login password for <strong className="text-white">{passwordUser.email}</strong>.
            </p>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  New Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setPasswordUser(null);
                    setNewPassword("");
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending || newPassword.length < 6}
                  className="px-5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deletingUser && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => setDeletingUser(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 text-rose-500 mb-4">
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white">Delete Administrator</h2>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Are you sure you want to permanently delete the administrator account for{" "}
              <strong className="text-white">{deletingUser.email}</strong>? They will no longer be able to access the admin area.
            </p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isPending}
                className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
