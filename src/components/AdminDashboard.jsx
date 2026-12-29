import React, { useEffect, useMemo, useState } from "react";

const ROLE_OPTIONS = ["Doctor", "Patient", "Admin"];
const VALID_SECTIONS = new Set(["users", "approvals", "schedules", "reports"]);
const STATUS_DISMISS_MS = 4000;
const ERROR_DISMISS_MS = 6000;

function formatDoctorName(doc) {
  const fullName = [doc?.firstName, doc?.lastName]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(" ");

  if (!fullName) {
    return doc?.username ? `@${doc.username}` : doc?.email || "Doctor";
  }
  return /^dr\.?\s/i.test(fullName) ? fullName : `Dr. ${fullName}`;
}

function normalizeSchedulesResponse(data) {
  if (Array.isArray(data?.schedules)) return data.schedules;
  if (Array.isArray(data?.doctors)) return data.doctors;
  return [];
}

export default function AdminDashboard({
  currentUser,
  apiBaseUrl = process.env.REACT_APP_API_URL || "http://localhost:5000",
  activeSection: controlledSection,
  onSectionChange,
  onPendingCountChange,
}) {
  const [internalSection, setInternalSection] = useState("users");
  const isSectionControlled =
    typeof controlledSection === "string" && VALID_SECTIONS.has(controlledSection);
  const activeSection = isSectionControlled ? controlledSection : internalSection;

  const setActiveSection = (section) => {
    if (!VALID_SECTIONS.has(section)) return;
    if (!isSectionControlled) {
      setInternalSection(section);
    }
    if (typeof onSectionChange === "function") {
      onSectionChange(section);
    }
  };

  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [doctorSchedules, setDoctorSchedules] = useState([]);

  const [roleDrafts, setRoleDrafts] = useState({});
  const [reportDrafts, setReportDrafts] = useState({});
  const [rejectionReasons, setRejectionReasons] = useState({});

  const [editingUserId, setEditingUserId] = useState("");
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phoneNumber: "",
    role: "Doctor",
    licenseNumber: "",
    specialization: "",
  });

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const userEmail = String(currentUser?.email || "").trim().toLowerCase();
  const userName = String(currentUser?.username || "").trim().toLowerCase();
  const userToken = currentUser?.token || "";

  const adminHeaders = useMemo(() => {
    const headers = { "Content-Type": "application/json" };
    if (userEmail) headers["x-user-email"] = userEmail;
    if (userName) headers["x-user-username"] = userName;
    if (userToken) {
      headers.Authorization = `Bearer ${userToken}`;
    }
    return headers;
  }, [userEmail, userName, userToken]);

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, reportsRes, schedulesRes] = await Promise.all([
        fetch(`${apiBaseUrl}/api/admin/users`, { headers: adminHeaders }),
        fetch(`${apiBaseUrl}/api/admin/reports`, { headers: adminHeaders }),
        fetch(`${apiBaseUrl}/api/admin/schedules`, { headers: adminHeaders }),
      ]);

      const usersData = await usersRes.json().catch(() => ({}));
      const reportsData = await reportsRes.json().catch(() => ({}));
      const schedulesData = await schedulesRes.json().catch(() => ({}));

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
      const loadedSchedules = schedulesRes.ok
        ? normalizeSchedulesResponse(schedulesData)
        : [];

      setUsers(loadedUsers);
      setReports(loadedReports);
      setDoctorSchedules(
        loadedSchedules.length > 0
          ? loadedSchedules
          : loadedUsers.filter((u) => u.role === "Doctor")
      );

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
  }, [apiBaseUrl, userEmail, userName, userToken]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = setTimeout(() => setStatusMessage(""), STATUS_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), ERROR_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [error]);

  const pendingDoctors = useMemo(
    () =>
      users.filter(
        (u) =>
          u.role === "Doctor" &&
          (u.doctorApprovalStatus === "pending" || !u.doctorApprovalStatus)
      ),
    [users]
  );

  useEffect(() => {
    if (typeof onPendingCountChange === "function") {
      onPendingCountChange(pendingDoctors.length);
    }
  }, [pendingDoctors.length, onPendingCountChange]);

  const stats = useMemo(() => {
    const doctorCount = users.filter((u) => u.role === "Doctor").length;
    const patientCount = users.filter((u) => u.role === "Patient").length;
    const unverifiedCount = users.filter((u) => !u.isEmailVerified).length;
    return {
      totalUsers: users.length,
      doctorCount,
      patientCount,
      pendingApprovals: pendingDoctors.length,
      unverifiedCount,
      totalReports: reports.length,
    };
  }, [users, reports, pendingDoctors]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      if (!matchesRole) return false;
      if (!q) return true;
      return (
        String(u.username || "").toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        `${u.firstName || ""} ${u.lastName || ""}`.toLowerCase().includes(q) ||
        String(u.licenseNumber || "").toLowerCase().includes(q) ||
        String(u.specialization || "").toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const startEditingUser = (user) => {
    setEditingUserId(user._id);
    setEditForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      username: user.username || "",
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
      role: user.role || "Doctor",
      licenseNumber: user.licenseNumber || "",
      specialization: user.specialization || "",
    });
  };

  const handleSaveUserDetails = async (e) => {
    e.preventDefault();
    if (!editingUserId) return;
    setBusyId(editingUserId);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(`${apiBaseUrl}/api/admin/users/${editingUserId}`, {
        method: "PATCH",
        headers: adminHeaders,
        body: JSON.stringify(editForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to update user.");
      }
      setStatusMessage(data.message || "User details updated.");
      setEditingUserId("");
      await loadAdminData();
    } catch (err) {
      setError(err?.message || "Failed to update user.");
    } finally {
      setBusyId("");
    }
  };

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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to update role.");
      }
      setStatusMessage(data.message || "Role updated.");
      await loadAdminData();
    } catch (err) {
      setError(err?.message || "Failed to update role.");
    } finally {
      setBusyId("");
    }
  };

  const handleVerifyEmail = async (userId) => {
    setBusyId(userId);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(
        `${apiBaseUrl}/api/admin/users/${userId}/verify-email`,
        {
          method: "PATCH",
          headers: adminHeaders,
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to verify email.");
      }
      setStatusMessage(data.message || "Email verified.");
      await loadAdminData();
    } catch (err) {
      setError(err?.message || "Failed to verify email.");
    } finally {
      setBusyId("");
    }
  };

  const handleToggleActive = async (user) => {
    setBusyId(user._id);
    setError("");
    setStatusMessage("");
    try {
      const nextActive = user.isActive === false ? true : false;
      const res = await fetch(
        `${apiBaseUrl}/api/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          headers: adminHeaders,
          body: JSON.stringify({ isActive: nextActive }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to update account status.");
      }
      setStatusMessage(
        data.message ||
          (nextActive ? "Account activated." : "Account deactivated.")
      );
      await loadAdminData();
    } catch (err) {
      setError(err?.message || "Failed to update account status.");
    } finally {
      setBusyId("");
    }
  };

  const handleDoctorApproval = async (userId, decision) => {
    setBusyId(userId);
    setError("");
    setStatusMessage("");
    try {
      const reason = String(rejectionReasons[userId] || "").trim();
      const res = await fetch(
        `${apiBaseUrl}/api/admin/users/${userId}/doctor-approval`,
        {
          method: "PATCH",
          headers: adminHeaders,
          body: JSON.stringify({
            decision,
            rejectionReason: decision === "rejected" ? reason : "",
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to update doctor approval.");
      }
      setStatusMessage(
        data.message ||
          (decision === "approved"
            ? "Doctor approved."
            : "Doctor application rejected.")
      );
      await loadAdminData();
    } catch (err) {
      setError(err?.message || "Failed to update doctor approval.");
    } finally {
      setBusyId("");
    }
  };

  const handleSaveReport = async (reportId) => {
    const draft = reportDrafts[reportId];
    if (!draft) return;
    setBusyId(reportId);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(`${apiBaseUrl}/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: adminHeaders,
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to update report.");
      }
      setStatusMessage(data.message || "Report updated.");
      await loadAdminData();
    } catch (err) {
      setError(err?.message || "Failed to update report.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#111c44]">
            Admin Control Center
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage users, approve doctor credentials, review read-only schedules, and reassign reports.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAdminData}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#c5d7f2] text-[#253b8b] hover:bg-[#f5f9ff] cursor-pointer"
        >
          {loading ? "Refreshing..." : "Refresh All"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total Users", value: stats.totalUsers },
          { label: "Doctors", value: stats.doctorCount },
          { label: "Patients", value: stats.patientCount },
          { label: "Pending Doctors", value: stats.pendingApprovals },
          { label: "Unverified", value: stats.unverifiedCount },
          { label: "Reports", value: stats.totalReports },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl bg-white border border-[#c5d7f2] p-4 shadow-2xs"
          >
            <div className="text-xs text-slate-500">{card.label}</div>
            <div className="text-2xl font-extrabold text-[#111c44] mt-1">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-300 px-4 py-3 text-sm font-semibold text-red-700 flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-sm font-semibold text-emerald-700 flex items-center justify-between gap-3"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage("")}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {!isSectionControlled && (
        <div className="flex flex-wrap gap-2">
          {[
            { id: "users", label: "User Management" },
            {
              id: "approvals",
              label: `Doctor Approvals (${pendingDoctors.length})`,
            },
            { id: "schedules", label: "Doctor Schedules" },
            { id: "reports", label: "Reports" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                activeSection === tab.id
                  ? "bg-[#253b8b] text-white border-[#253b8b]"
                  : "bg-white text-slate-700 border-[#c5d7f2] hover:bg-[#f5f9ff]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {activeSection === "users" && (
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, username, email, license..."
              className="w-full sm:w-72 rounded-xl border border-[#c5d7f2] px-3.5 py-2 text-sm"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm bg-white"
            >
              <option value="ALL">All Roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {editingUserId && (
            <form
              onSubmit={handleSaveUserDetails}
              className="rounded-2xl bg-[#f5f9ff] border border-[#c5d7f2] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#111c44]">
                  Edit User Details
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingUserId("")}
                  className="text-xs font-semibold text-slate-500 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={editForm.firstName}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, firstName: e.target.value }))
                  }
                  placeholder="First Name"
                  className="rounded-xl border border-[#c5d7f2] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editForm.lastName}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, lastName: e.target.value }))
                  }
                  placeholder="Last Name"
                  className="rounded-xl border border-[#c5d7f2] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editForm.username}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, username: e.target.value }))
                  }
                  placeholder="Username"
                  className="rounded-xl border border-[#c5d7f2] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="Email"
                  className="rounded-xl border border-[#c5d7f2] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editForm.phoneNumber}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, phoneNumber: e.target.value }))
                  }
                  placeholder="Phone"
                  className="rounded-xl border border-[#c5d7f2] bg-white px-3 py-2 text-sm"
                />
                <select
                  value={editForm.role}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, role: e.target.value }))
                  }
                  className="rounded-xl border border-[#c5d7f2] bg-white px-3 py-2 text-sm"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={editForm.licenseNumber}
                  onChange={(e) =>
                    setEditForm((p) => ({
                      ...p,
                      licenseNumber: e.target.value,
                    }))
                  }
                  placeholder="License Number"
                  className="rounded-xl border border-[#c5d7f2] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editForm.specialization}
                  onChange={(e) =>
                    setEditForm((p) => ({
                      ...p,
                      specialization: e.target.value,
                    }))
                  }
                  placeholder="Specialization"
                  className="rounded-xl border border-[#c5d7f2] bg-white px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busyId === editingUserId}
                className="rounded-xl bg-[#253b8b] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-3">User</th>
                  <th className="py-2.5 pr-3">Role</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const isActive = u.isActive !== false;
                  return (
                    <tr key={u._id}>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-[#111c44]">
                          {u.role === "Doctor"
                            ? formatDoctorName(u)
                            : `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
                              u.username}
                        </div>
                        <div className="text-slate-500">
                          @{u.username} • {u.email}
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={roleDrafts[u._id] || u.role}
                            onChange={(e) =>
                              setRoleDrafts((prev) => ({
                                ...prev,
                                [u._id]: e.target.value,
                              }))
                            }
                            className="rounded-lg border border-[#c5d7f2] bg-white px-2 py-1 text-xs"
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={busyId === u._id}
                            onClick={() => handleSaveRole(u._id)}
                            className="rounded-lg bg-[#253b8b] text-white px-2.5 py-1 font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </td>
                      <td className="py-3 pr-3 space-y-1">
                        <div>
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 font-semibold ${
                              isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {isActive ? "Active" : "Deactivated"}
                          </span>
                        </div>
                        <div className="text-slate-500">
                          {u.isEmailVerified ? "Verified" : "Unverified"}
                          {u.role === "Doctor" &&
                            ` • ${u.doctorApprovalStatus || "pending"}`}
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditingUser(u)}
                            className="rounded-lg border border-[#c5d7f2] px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            Edit
                          </button>
                          {!u.isEmailVerified && (
                            <button
                              type="button"
                              disabled={busyId === u._id}
                              onClick={() => handleVerifyEmail(u._id)}
                              className="rounded-lg border border-blue-200 px-2.5 py-1 font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              Verify Email
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === u._id}
                            onClick={() => handleToggleActive(u)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            {isActive ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSection === "approvals" && (
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-[#111c44]">
            Pending Doctor Approvals
          </h3>
          {pendingDoctors.length === 0 ? (
            <p className="text-sm text-slate-500">
              No doctors are currently waiting for approval.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingDoctors.map((doc) => (
                <div
                  key={doc._id}
                  className="rounded-xl border border-[#c5d7f2] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#111c44]">
                        {formatDoctorName(doc)}
                      </div>
                      <div className="text-xs text-slate-500">
                        @{doc.username} • {doc.email}
                        {doc.specialization ? ` • ${doc.specialization}` : ""}
                        {doc.licenseNumber
                          ? ` • License: ${doc.licenseNumber}`
                          : ""}
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold">
                      Pending
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={rejectionReasons[doc._id] || ""}
                      onChange={(e) =>
                        setRejectionReasons((prev) => ({
                          ...prev,
                          [doc._id]: e.target.value,
                        }))
                      }
                      placeholder="Optional rejection reason..."
                      className="flex-1 min-w-[220px] rounded-xl border border-[#c5d7f2] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busyId === doc._id}
                      onClick={() => handleDoctorApproval(doc._id, "approved")}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === doc._id}
                      onClick={() => handleDoctorApproval(doc._id, "rejected")}
                      className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === "schedules" && (
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-[#111c44]">
            Doctor Availability Schedules (Read-Only)
          </h3>

          {doctorSchedules.length === 0 ? (
            <p className="text-sm text-slate-500">
              No doctor schedules found.
            </p>
          ) : (
            <div className="space-y-3">
              {doctorSchedules.map((doc) => {
                const slots = Array.isArray(doc.availabilitySchedule)
                  ? doc.availabilitySchedule
                  : [];
                return (
                  <div
                    key={doc._id || doc.email || doc.username}
                    className="rounded-xl border border-[#c5d7f2] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-[#111c44]">
                          {formatDoctorName(doc)}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {[
                            doc.username ? `@${doc.username}` : "",
                            doc.email || "",
                            doc.specialization || "",
                            doc.licenseNumber
                              ? `License: ${doc.licenseNumber}`
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#eef4fd] text-[#253b8b] border border-[#c5d7f2] px-2.5 py-0.5 text-xs font-semibold">
                        {doc.doctorApprovalStatus || "approved"}
                      </span>
                    </div>

                    {slots.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No availability slots published.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {slots.map((slot) => (
                          <div
                            key={slot._id || `${slot.day}-${slot.startTime}`}
                            className="rounded-lg bg-[#f5f9ff] border border-[#c5d7f2] px-3 py-2 text-xs"
                          >
                            <div className="font-bold text-[#253b8b]">
                              {slot.day}
                            </div>
                            <div className="text-[#111c44] font-semibold">
                              {slot.startTime} – {slot.endTime}
                            </div>
                            {slot.note && (
                              <div className="text-slate-600 mt-0.5">
                                {slot.note}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeSection === "reports" && (
        <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-[#111c44]">Reports</h3>
          {reports.length === 0 ? (
            <p className="text-sm text-slate-500">No reports available.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => {
                const draft = reportDrafts[r._id] || {
                  email: r.email || "",
                  doctorName: r.doctorName || "",
                };
                return (
                  <div
                    key={r._id}
                    className="rounded-xl border border-[#c5d7f2] p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="text-xs">
                      <div className="font-bold text-[#111c44]">
                        {r.patientName || r.patientId || "Report"}
                      </div>
                      <div className="text-slate-500">
                        Risk: {r.riskLevel || "N/A"}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="email"
                        value={draft.email}
                        onChange={(e) =>
                          setReportDrafts((prev) => ({
                            ...prev,
                            [r._id]: { ...draft, email: e.target.value },
                          }))
                        }
                        placeholder="Patient Email"
                        className="rounded-lg border border-[#c5d7f2] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={draft.doctorName}
                        onChange={(e) =>
                          setReportDrafts((prev) => ({
                            ...prev,
                            [r._id]: { ...draft, doctorName: e.target.value },
                          }))
                        }
                        placeholder="Doctor Name"
                        className="rounded-lg border border-[#c5d7f2] px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busyId === r._id}
                        onClick={() => handleSaveReport(r._id)}
                        className="rounded-lg bg-[#253b8b] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}