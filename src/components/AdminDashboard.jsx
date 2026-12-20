import React, { useEffect, useMemo, useState } from "react";

const ROLE_OPTIONS = ["Doctor", "Patient", "Admin"];

export default function AdminDashboard({
  currentUser,
  apiBaseUrl = process.env.REACT_APP_API_URL || "http://localhost:5000",
}) {
  const [activeSection, setActiveSection] = useState("users");
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [roleDrafts, setRoleDrafts] = useState({});
  const [reportDrafts, setReportDrafts] = useState({});
  const [editingUser, setEditingUser] = useState(null);
  const [editUserForm, setEditUserForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
    role: "Doctor",
    isEmailVerified: false,
  });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const adminHeaders = useMemo(() => {
    const headers = { "Content-Type": "application/json" };
    if (currentUser?.email) {
      headers["x-user-email"] = String(currentUser.email).trim().toLowerCase();
    }
    return headers;
  }, [currentUser?.email]);

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, reportsRes] = await Promise.all([
        fetch(`${apiBaseUrl}/api/admin/users`, { headers: adminHeaders }),
        fetch(`${apiBaseUrl}/api/admin/reports`, { headers: adminHeaders }),
      ]);

      const usersData = await usersRes.json();
      const reportsData = await reportsRes.json();

      if (!usersRes.ok) {
        throw new Error(usersData.message || "Failed to load users.");
      }
      if (!reportsRes.ok) {
        throw new Error(reportsData.message || "Failed to load reports.");
      }

      const loadedUsers = Array.isArray(usersData.users) ? usersData.users : [];
      const loadedReports = Array.isArray(reportsData.reports)
        ? reportsData.reports
        : [];

      setUsers(loadedUsers);
      setReports(loadedReports);

      const nextRoleDrafts = {};
      loadedUsers.forEach((u) => {
        nextRoleDrafts[u._id] = u.role || "Doctor";
      });
      setRoleDrafts(nextRoleDrafts);

      const nextReportDrafts = {};
      loadedReports.forEach((r) => {
        nextReportDrafts[r._id] = {
          email: r.email || "",
          doctorName: r.doctorName || "",
        };
      });
      setReportDrafts(nextReportDrafts);
    } catch (err) {
      setError(err?.message || "Could not load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiBaseUrl, currentUser?.email]);

  useEffect(() => {
    if (!statusMessage && !error) return;
    const timer = setTimeout(() => {
      setStatusMessage("");
      setError("");
    }, 3500);
    return () => clearTimeout(timer);
  }, [statusMessage, error]);

  const stats = useMemo(() => {
    const doctorCount = users.filter((u) => u.role === "Doctor").length;
    const patientCount = users.filter((u) => u.role === "Patient").length;
    const unverifiedCount = users.filter((u) => !u.isEmailVerified).length;

    return {
      totalUsers: users.length,
      doctorCount,
      patientCount,
      unverifiedCount,
      totalReports: reports.length,
    };
  }, [users, reports]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      if (!matchesRole) return false;
      if (!q) return true;
      return (
        String(u.username || "")
          .toLowerCase()
          .includes(q) ||
        String(u.email || "")
          .toLowerCase()
          .includes(q) ||
        `${u.firstName || ""} ${u.lastName || ""}`
          .toLowerCase()
          .includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const handleSaveRole = async (userId) => {
    const nextRole = roleDrafts[userId];
    if (!nextRole) return;

    setBusyId(userId);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(`${apiBaseUrl}/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: adminHeaders,
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update role.");
      }

      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: data.user.role } : u))
      );
      setStatusMessage(`Updated role to ${data.user.role}.`);
    } catch (err) {
      setError(err?.message || "Failed to update role.");
    } finally {
      setBusyId("");
    }
  };

  const openEditUser = (u) => {
    setEditingUser(u);
    setEditUserForm({
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      username: u.username || "",
      email: u.email || "",
      phone: u.phone || "",
      role: u.role || "Doctor",
      isEmailVerified: Boolean(u.isEmailVerified),
    });
  };

  const handleSaveUserEdit = async (e) => {
    e.preventDefault();
    if (!editingUser?._id) return;

    const userId = editingUser._id;
    setBusyId(userId);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(`${apiBaseUrl}/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: adminHeaders,
        body: JSON.stringify(editUserForm),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update user.");
      }

      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, ...data.user } : u))
      );
      setRoleDrafts((prev) => ({ ...prev, [userId]: data.user.role }));
      setEditingUser(null);
      setStatusMessage("User updated.");
    } catch (err) {
      setError(err?.message || "Failed to update user.");
    } finally {
      setBusyId("");
    }
  };

  const handleDeleteUser = async (user) => {
    const label = user.email || user.username || "this user";
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) {
      return;
    }

    setBusyId(user._id);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(`${apiBaseUrl}/api/admin/users/${user._id}`, {
        method: "DELETE",
        headers: adminHeaders,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to delete user.");
      }

      setUsers((prev) => prev.filter((u) => u._id !== user._id));
      if (editingUser?._id === user._id) setEditingUser(null);
      setStatusMessage("User deleted.");
    } catch (err) {
      setError(err?.message || "Failed to delete user.");
    } finally {
      setBusyId("");
    }
  };

  const handleVerifyUser = async (userId) => {
    setBusyId(userId);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(
        `${apiBaseUrl}/api/admin/users/${userId}/verify`,
        {
          method: "PATCH",
          headers: adminHeaders,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to verify user.");
      }

      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, isEmailVerified: true } : u
        )
      );
      setStatusMessage("User email marked as verified.");
    } catch (err) {
      setError(err?.message || "Failed to verify user.");
    } finally {
      setBusyId("");
    }
  };

  const handleSaveReportLink = async (reportId) => {
    const draft = reportDrafts[reportId];
    if (!draft) return;

    setBusyId(reportId);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(
        `${apiBaseUrl}/api/admin/reports/${reportId}/reassign`,
        {
          method: "PATCH",
          headers: adminHeaders,
          body: JSON.stringify({
            email: draft.email,
            doctorName: draft.doctorName,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to reassign report.");
      }

      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? data.report : r))
      );
      setStatusMessage("Report assignment updated.");
    } catch (err) {
      setError(err?.message || "Failed to reassign report.");
    } finally {
      setBusyId("");
    }
  };

  const handleDeleteReport = async (report) => {
    const label = report.name || report.patientId || "this report";
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) {
      return;
    }

    setBusyId(report._id);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(
        `${apiBaseUrl}/api/admin/reports/${report._id}`,
        {
          method: "DELETE",
          headers: adminHeaders,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to delete report.");
      }

      setReports((prev) => prev.filter((r) => r._id !== report._id));
      setStatusMessage("Report deleted.");
    } catch (err) {
      setError(err?.message || "Failed to delete report.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-4 shadow-2xs">
          <div className="text-xs text-slate-500">Total Users</div>
          <div className="text-2xl font-extrabold text-[#111c44] mt-1">
            {stats.totalUsers}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-4 shadow-2xs">
          <div className="text-xs text-slate-500">Doctors</div>
          <div className="text-2xl font-extrabold text-[#253b8b] mt-1">
            {stats.doctorCount}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-4 shadow-2xs">
          <div className="text-xs text-slate-500">Patients</div>
          <div className="text-2xl font-extrabold text-[#253b8b] mt-1">
            {stats.patientCount}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-4 shadow-2xs">
          <div className="text-xs text-slate-500">Unverified</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">
            {stats.unverifiedCount}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-4 shadow-2xs">
          <div className="text-xs text-slate-500">Reports</div>
          <div className="text-2xl font-extrabold text-[#111c44] mt-1">
            {stats.totalReports}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-300 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-sm font-semibold text-emerald-700"
        >
          {statusMessage}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSection("users")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${
              activeSection === "users"
                ? "bg-[#253b8b] text-white"
                : "bg-white text-slate-700 border border-[#c5d7f2]"
            }`}
          >
            User Management
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("reports")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${
              activeSection === "reports"
                ? "bg-[#253b8b] text-white"
                : "bg-white text-slate-700 border border-[#c5d7f2]"
            }`}
          >
            Report Links & Audit
          </button>
        </div>

        <button
          type="button"
          onClick={loadAdminData}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#c5d7f2] text-[#253b8b] hover:bg-[#f5f9ff] cursor-pointer"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {editingUser && (
        <form
          onSubmit={handleSaveUserEdit}
          className="rounded-2xl bg-white border border-[#253b8b]/40 p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111c44]">
              Edit User — @{editingUser.username}
            </h3>
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={editUserForm.firstName}
              onChange={(e) =>
                setEditUserForm((p) => ({ ...p, firstName: e.target.value }))
              }
              placeholder="First name"
              className="rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={editUserForm.lastName}
              onChange={(e) =>
                setEditUserForm((p) => ({ ...p, lastName: e.target.value }))
              }
              placeholder="Last name"
              className="rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={editUserForm.username}
              onChange={(e) =>
                setEditUserForm((p) => ({ ...p, username: e.target.value }))
              }
              placeholder="Username"
              className="rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm"
            />
            <input
              type="email"
              value={editUserForm.email}
              onChange={(e) =>
                setEditUserForm((p) => ({ ...p, email: e.target.value }))
              }
              placeholder="Email"
              className="rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={editUserForm.phone}
              onChange={(e) =>
                setEditUserForm((p) => ({ ...p, phone: e.target.value }))
              }
              placeholder="Phone"
              className="rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm"
            />
            <select
              value={editUserForm.role}
              onChange={(e) =>
                setEditUserForm((p) => ({ ...p, role: e.target.value }))
              }
              className="rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm bg-white"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={editUserForm.isEmailVerified}
                onChange={(e) =>
                  setEditUserForm((p) => ({
                    ...p,
                    isEmailVerified: e.target.checked,
                  }))
                }
              />
              Email Verified
            </label>

            <button
              type="submit"
              disabled={busyId === editingUser._id}
              className="rounded-lg bg-[#253b8b] text-white px-4 py-2 text-xs font-semibold hover:bg-[#1c2e6e] disabled:opacity-60 cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      )}

      {activeSection === "users" ? (
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, username, or email..."
              className="flex-1 rounded-xl border border-[#c5d7f2] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#253b8b]/15"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-[#c5d7f2] px-3.5 py-2 text-sm bg-white"
            >
              <option value="ALL">All Roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-3">User</th>
                  <th className="py-2.5 pr-3">Email</th>
                  <th className="py-2.5 pr-3">Verified</th>
                  <th className="py-2.5 pr-3">Role</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr
                    key={u._id}
                    className="border-b border-slate-100 last:border-none"
                  >
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#111c44]">
                        {u.firstName} {u.lastName}
                      </div>
                      <div className="text-xs text-slate-500">@{u.username}</div>
                    </td>
                    <td className="py-3 pr-3 text-slate-700">{u.email}</td>
                    <td className="py-3 pr-3">
                      {u.isEmailVerified ? (
                        <span className="inline-flex rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold">
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={roleDrafts[u._id] || u.role}
                        onChange={(e) =>
                          setRoleDrafts((prev) => ({
                            ...prev,
                            [u._id]: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-[#c5d7f2] px-2.5 py-1.5 text-xs bg-white"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleSaveRole(u._id)}
                        className="rounded-lg bg-[#253b8b] text-white px-3 py-1.5 text-xs font-semibold hover:bg-[#1c2e6e] disabled:opacity-60 cursor-pointer"
                      >
                        Save Role
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => openEditUser(u)}
                        className="rounded-lg border border-[#c5d7f2] text-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-[#f5f9ff] disabled:opacity-60 cursor-pointer"
                      >
                        Edit
                      </button>
                      {!u.isEmailVerified && (
                        <button
                          type="button"
                          disabled={busyId === u._id}
                          onClick={() => handleVerifyUser(u._id)}
                          className="rounded-lg border border-[#253b8b] text-[#253b8b] px-3 py-1.5 text-xs font-semibold hover:bg-[#f5f9ff] disabled:opacity-60 cursor-pointer"
                        >
                          Verify
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleDeleteUser(u)}
                        className="rounded-lg border border-red-200 text-red-700 px-3 py-1.5 text-xs font-semibold hover:bg-red-50 disabled:opacity-60 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && filteredUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-sm text-slate-500"
                    >
                      No matching users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-3">Patient</th>
                <th className="py-2.5 pr-3">Linked Email</th>
                <th className="py-2.5 pr-3">Attending Doctor</th>
                <th className="py-2.5 pr-3">Risk</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => {
                const draft = reportDrafts[r._id] || {
                  email: r.email || "",
                  doctorName: r.doctorName || "",
                };
                return (
                  <tr
                    key={r._id}
                    className="border-b border-slate-100 last:border-none"
                  >
                    <td className="py-3 pr-3 font-semibold text-[#111c44]">
                      {r.name || r.patientId || "Report"}
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="email"
                        value={draft.email}
                        onChange={(e) =>
                          setReportDrafts((prev) => ({
                            ...prev,
                            [r._id]: { ...draft, email: e.target.value },
                          }))
                        }
                        className="w-56 rounded-lg border border-[#c5d7f2] px-2.5 py-1.5 text-xs"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="text"
                        value={draft.doctorName}
                        onChange={(e) =>
                          setReportDrafts((prev) => ({
                            ...prev,
                            [r._id]: { ...draft, doctorName: e.target.value },
                          }))
                        }
                        className="w-44 rounded-lg border border-[#c5d7f2] px-2.5 py-1.5 text-xs"
                      />
                    </td>
                    <td className="py-3 pr-3 text-xs font-semibold text-slate-700">
                      {r.riskLabel || r.riskLevel || "—"}
                    </td>
                    <td className="py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={busyId === r._id}
                        onClick={() => handleSaveReportLink(r._id)}
                        className="rounded-lg bg-[#253b8b] text-white px-3 py-1.5 text-xs font-semibold hover:bg-[#1c2e6e] disabled:opacity-60 cursor-pointer"
                      >
                        Save Link
                      </button>
                      <button
                        type="button"
                        disabled={busyId === r._id}
                        onClick={() => handleDeleteReport(r)}
                        className="rounded-lg border border-red-200 text-red-700 px-3 py-1.5 text-xs font-semibold hover:bg-red-50 disabled:opacity-60 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!loading && reports.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-sm text-slate-500"
                  >
                    No reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}