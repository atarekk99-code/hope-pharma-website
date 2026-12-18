"use client";

import { useMemo, useState } from "react";
import {
  PERMISSIONS,
  ROLE_LABELS,
  parsePermissions,
  type Role,
} from "@/lib/permissions";

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

const inputClass =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

type Draft = {
  id?: string;
  name: string;
  email: string;
  password: string;
  role: "MANAGER" | "STAFF";
  permissions: string[];
  isActive: boolean;
};

const emptyDraft: Draft = {
  name: "",
  email: "",
  password: "",
  role: "STAFF",
  permissions: [],
  isActive: true,
};

export function UsersManager({
  meId,
  initialUsers,
}: {
  meId: string;
  initialUsers: StaffUser[];
}) {
  const [users, setUsers] = useState(initialUsers);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const groups = useMemo(() => {
    const map = new Map<string, typeof PERMISSIONS[number][]>();
    for (const p of PERMISSIONS) {
      const list = map.get(p.group) ?? [];
      list.push(p);
      map.set(p.group, list);
    }
    return Array.from(map.entries());
  }, []);

  function openCreate() {
    setError(null);
    setDraft({ ...emptyDraft });
  }

  function openEdit(user: StaffUser) {
    setError(null);
    setDraft({
      id: user.id,
      name: user.name,
      email: user.email,
      password: "",
      role: user.role === "MANAGER" ? "MANAGER" : "STAFF",
      permissions: parsePermissions(user.permissions),
      isActive: user.isActive,
    });
  }

  function togglePermission(key: string) {
    setDraft((d) =>
      d
        ? {
            ...d,
            permissions: d.permissions.includes(key)
              ? d.permissions.filter((k) => k !== key)
              : [...d.permissions, key],
          }
        : d
    );
  }

  async function save() {
    if (!draft) return;
    setSaving(true);
    setError(null);

    const isEdit = Boolean(draft.id);
    const payload: Record<string, unknown> = isEdit
      ? {
          name: draft.name,
          role: draft.role,
          permissions: draft.permissions,
          isActive: draft.isActive,
        }
      : {
          name: draft.name,
          email: draft.email,
          password: draft.password,
          role: draft.role,
          permissions: draft.permissions,
        };
    if (isEdit && draft.password) payload.password = draft.password;

    try {
      const res = await fetch(
        isEdit ? `/api/admin/users/${draft.id}` : "/api/admin/users",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to save changes.");
        setSaving(false);
        return;
      }
      setUsers((list) => {
        const exists = list.some((u) => u.id === data.user.id);
        return exists
          ? list.map((u) => (u.id === data.user.id ? data.user : u))
          : [...list, data.user];
      });
      setDraft(null);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(user: StaffUser) {
    setBusyId(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUsers((list) =>
          list.map((u) => (u.id === data.user.id ? data.user : u))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            Users &amp; Roles
          </h1>
          <p className="mt-1 text-sm text-slatey">
            Create team members and grant them limited authority. Super Admin
            always keeps full control.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          + Add team member
        </button>
      </div>

      {draft ? (
        <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-ink">
            {draft.id ? `Edit ${draft.name}` : "New team member"}
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-ink">Full name</label>
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-ink">Role</label>
              <select
                value={draft.role}
                onChange={(e) =>
                  setDraft({ ...draft, role: e.target.value as Draft["role"] })
                }
                className={inputClass}
              >
                <option value="STAFF">{ROLE_LABELS.STAFF}</option>
                <option value="MANAGER">{ROLE_LABELS.MANAGER}</option>
              </select>
            </div>
            {!draft.id ? (
              <>
                <div>
                  <label className="text-sm font-semibold text-ink">Email</label>
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-ink">
                    Temporary password
                  </label>
                  <input
                    type="text"
                    value={draft.password}
                    onChange={(e) =>
                      setDraft({ ...draft, password: e.target.value })
                    }
                    placeholder="At least 8 characters"
                    className={inputClass}
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="text-sm font-semibold text-ink">
                  Reset password{" "}
                  <span className="font-normal text-slatey">(optional)</span>
                </label>
                <input
                  type="text"
                  value={draft.password}
                  onChange={(e) =>
                    setDraft({ ...draft, password: e.target.value })
                  }
                  placeholder="Leave blank to keep current"
                  className={inputClass}
                />
              </div>
            )}
          </div>

          <div className="mt-6">
            <p className="text-sm font-semibold text-ink">Authorities</p>
            <p className="mb-3 text-xs text-slatey">
              Select what this member is allowed to do.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {groups.map(([group, items]) => (
                <div key={group} className="rounded-xl bg-mist p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand">
                    {group}
                  </p>
                  <div className="space-y-2">
                    {items.map((p) => (
                      <label
                        key={p.key}
                        className="flex cursor-pointer items-center gap-2.5 text-sm text-ink"
                      >
                        <input
                          type="checkbox"
                          checked={draft.permissions.includes(p.key)}
                          onChange={() => togglePermission(p.key)}
                          className="h-4 w-4 accent-brand"
                        />
                        {p.label}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {draft.id ? (
            <label className="mt-5 flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) =>
                  setDraft({ ...draft, isActive: e.target.checked })
                }
                className="h-4 w-4 accent-brand"
              />
              Account active
            </label>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-lg bg-brand-soft px-3.5 py-2.5 text-sm font-medium text-brand-dark">
              {error}
            </p>
          ) : null}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-lg border border-ink/15 px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-mist text-xs font-bold uppercase tracking-wide text-slatey">
            <tr>
              <th className="px-5 py-3.5">Member</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="hidden px-5 py-3.5 md:table-cell">
                Authorities
              </th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {users.map((u) => {
              const perms =
                u.role === "SUPER_ADMIN"
                  ? ["All"]
                  : parsePermissions(u.permissions);
              return (
                <tr key={u.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-ink">{u.name}</p>
                    <p className="text-xs text-slatey">{u.email}</p>
                  </td>
                  <td className="px-5 py-4 text-ink">
                    {ROLE_LABELS[u.role as Role] ?? u.role}
                  </td>
                  <td className="hidden px-5 py-4 text-slatey md:table-cell">
                    {u.role === "SUPER_ADMIN"
                      ? "Full control"
                      : perms.length
                        ? `${perms.length} permission${perms.length > 1 ? "s" : ""}`
                        : "None"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        u.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-ink/5 text-slatey"
                      }`}
                    >
                      {u.isActive ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {u.role === "SUPER_ADMIN" ? (
                      <span className="text-xs text-slatey">—</span>
                    ) : (
                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="text-xs font-semibold text-brand hover:text-brand-dark"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleActive(u)}
                          disabled={busyId === u.id || u.id === meId}
                          className="text-xs font-semibold text-slatey transition hover:text-ink disabled:opacity-40"
                        >
                          {u.isActive ? "Disable" : "Enable"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
