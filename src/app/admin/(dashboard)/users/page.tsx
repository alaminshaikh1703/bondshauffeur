"use client";

import React, { useEffect, useState, useCallback } from "react";
import { UserPlus, Trash2 } from "lucide-react";

interface AdminUserRow {
  id: string;
  username: string;
  email: string;
  name: string;
  role: "ADMIN" | "MODERATOR";
  isActive: boolean;
  lastLoginAt: string | null;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "MODERATOR">("MODERATOR");
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, name, password, role }),
    });
    const data = await res.json();
    setCreating(false);
    if (!res.ok) {
      setError(data.error || "Failed to create account");
      return;
    }
    setUsername("");
    setEmail("");
    setName("");
    setPassword("");
    loadUsers();
  };

  const toggleActive = async (u: AdminUserRow) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Failed to update");
      return;
    }
    loadUsers();
  };

  const removeUser = async (u: AdminUserRow) => {
    if (!confirm(`Delete account @${u.username}?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Failed to delete");
      return;
    }
    loadUsers();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Team &amp; Roles</h1>
        <p className="text-xs text-gray-500">
          Create Admin or Moderator credentials and manage workspace access.
        </p>
      </div>

      {/* Add Account Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4 text-xs"
      >
        <div className="flex items-center gap-2 font-bold text-gray-900 text-sm">
          <UserPlus className="w-4 h-4 text-[#C5A059]" />
          <span>Add Admin / Moderator</span>
        </div>

        {error && (
          <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            required
            placeholder="User ID (e.g. dispatch1)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-gray-200"
          />
          <input
            required
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-gray-200"
          />
          <input
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-gray-200"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Password (6+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-gray-200"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "ADMIN" | "MODERATOR")}
            className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white"
          >
            <option value="MODERATOR">MODERATOR</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="px-5 py-2.5 rounded-xl bg-[#0B0E14] text-white font-semibold hover:bg-gray-800 cursor-pointer disabled:opacity-50"
        >
          {creating ? "Creating..." : "Create Account"}
        </button>
      </form>

      {/* Users List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50/70">
              <th className="py-3 px-4">User ID</th>
              <th className="py-3 px-4">Name &amp; Email</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Last Login</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-400">Loading accounts...</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-mono font-semibold text-gray-900">@{u.username}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-gray-900">{u.name}</div>
                    <div className="text-[11px] text-gray-500">{u.email}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-800">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-500">
                    {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleActive(u)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer ${
                        u.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                      }`}
                    >
                      {u.isActive ? "Active" : "Suspended"}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => removeUser(u)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                      aria-label={`Delete ${u.username}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
