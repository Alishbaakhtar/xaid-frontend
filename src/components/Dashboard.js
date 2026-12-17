import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const PAGE_SIZE = 5;

const STATIC_PERIOD_METRICS = {
  "Last Week": {
    appointments: {
      value: "1,079",
      delta: "-2.1% vs prior week",
      positive: false,
    },
    screened: {
      value: "412",
      delta: "+6.4% vs prior week",
      positive: true,
    },
    breakdown: [
      { label: "Admitted", count: 1340, color: "#0b5ed7" },
      { label: "Discharged", count: 1550, color: "#2563eb" },
      { label: "Transferred", count: 85, color: "#60a5fa" },
      { label: "Follow-up", count: 4880, color: "#93c5fd" },
    ],
    groupBars: [
      { label: "Clinical", value: 640 },
      { label: "Lab & Diag", value: 520 },
      { label: "Counseling", value: 890 },
      { label: "Pharmacy", value: 710 },
      { label: "Nursing", value: 460 },
      { label: "Admin", value: 290 },
    ],
  },
  "Last Month": {
    appointments: {
      value: "4,390",
      delta: "+3.5% vs prior month",
      positive: true,
    },
    screened: {
      value: "1,685",
      delta: "+9.1% vs prior month",
      positive: true,
    },
    breakdown: [
      { label: "Admitted", count: 4920, color: "#0b5ed7" },
      { label: "Discharged", count: 5810, color: "#2563eb" },
      { label: "Transferred", count: 310, color: "#60a5fa" },
      { label: "Follow-up", count: 18420, color: "#93c5fd" },
    ],
    groupBars: [
      { label: "Clinical", value: 2450 },
      { label: "Lab & Diag", value: 2180 },
      { label: "Counseling", value: 3120 },
      { label: "Pharmacy", value: 2740 },
      { label: "Nursing", value: 1890 },
      { label: "Admin", value: 1120 },
    ],
  },
};

function StatIcon({ type }) {
  if (type === "appointments") {
    return (
      <svg
        className="w-5 h-5 text-[#0b5ed7]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    );
  }
  if (type === "screened") {
    return (
      <svg
        className="w-5 h-5 text-[#0b5ed7]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M9 3h6" />
        <path d="M10 3v6.5L5.5 18a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3L14 9.5V3" />
      </svg>
    );
  }
  return (
    <svg
      className="w-5 h-5 text-[#0b5ed7]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function formatDate(isoString) {
  if (!isoString) return "Recently";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "Recently";

  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function Dashboard({ onNavigate }) {
  const [range, setRange] = useState("Last Week");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [patients, setPatients] = useState([]);
  const [totalPatients, setTotalPatients] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${API_BASE_URL}/api/patients`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to load patients");
      }
      setPatients(Array.isArray(data.patients) ? data.patients : []);
      setTotalPatients(
        typeof data.totalPatients === "number"
          ? data.totalPatients
          : (data.patients || []).length
      );
    } catch (err) {
      setError(err.message || "Could not connect to backend");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const current =
    STATIC_PERIOD_METRICS[range] || STATIC_PERIOD_METRICS["Last Week"];

  const summaryCards = [
    {
      label: "Total Patients",
      value: loading ? "..." : totalPatients.toLocaleString(),
      delta: "Live from database",
      positive: true,
      icon: "patients",
    },
    {
      label: "Appointments",
      value: current.appointments.value,
      delta: current.appointments.delta,
      positive: current.appointments.positive,
      icon: "appointments",
    },
    {
      label: "Screened Cases",
      value: current.screened.value,
      delta: current.screened.delta,
      positive: current.screened.positive,
      icon: "screened",
    },
  ];

  const totalBreakdown = current.breakdown.reduce(
    (sum, item) => sum + item.count,
    0
  );
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const donutSegments = current.breakdown.map((item) => {
    const fraction = totalBreakdown > 0 ? item.count / totalBreakdown : 0;
    const strokeLength = fraction * circumference;
    const offset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return {
      ...item,
      strokeLength,
      offset,
    };
  });

  const maxBarValue = Math.max(...current.groupBars.map((b) => b.value), 1);

  const filteredPatients = patients.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const pid = (p.patientId || p._id || "").toLowerCase();
    const pname = (p.name || "").toLowerCase();
    const pdept = (p.occupation || p.gender || "").toLowerCase();
    const psymptoms = Array.isArray(p.symptoms)
      ? p.symptoms.join(" ").toLowerCase()
      : "";
    return (
      pid.includes(q) ||
      pname.includes(q) ||
      pdept.includes(q) ||
      psymptoms.includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedPatients = filteredPatients.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const rows = [
      ["Patient ID", "Name", "Department / Occupation", "Date", "Status"],
      ...filteredPatients.map((p) => [
        p.patientId || p._id || "",
        p.name || "Unnamed Patient",
        p.occupation || p.gender || "General Clinic",
        formatDate(p.createdAt),
        p.labReport?.fileName ? "Active" : "Pending",
      ]),
    ];
    const csv = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `xaid-dashboard-${range.toLowerCase().replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="bg-white border border-[#c5d7f2] rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Overview
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-sm font-medium text-slate-700">
            {range} Summary
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            aria-label="Time range"
            className="text-sm bg-[#eef5ff] text-[#084298] font-medium border border-[#dbe4f0] rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0b5ed7]"
          >
            <option value="Last Week">Last Week</option>
            <option value="Last Month">Last Month</option>
          </select>

          {typeof onNavigate === "function" && (
            <button
              type="button"
              onClick={() => onNavigate("entry")}
              className="text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-[#eef5ff] hover:bg-[#dbeafe] text-[#0b5ed7] border border-[#c5d7f2] transition cursor-pointer"
            >
              + New Patient Entry
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCsv}
            className="text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-[#0b5ed7] hover:bg-[#084298] text-white transition cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Top 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {summaryCards.map((card) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white border border-[#c5d7f2] rounded-xl p-5 flex items-start justify-between"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="text-2xl font-bold text-[#253b8b] mt-1">
                {card.value}
              </p>
              <p
                className={`text-xs font-medium mt-2 ${
                  card.positive ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {card.delta}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#eef5ff] border border-[#dbe4f0] flex items-center justify-center shrink-0">
              <StatIcon type={card.icon} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Middle Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Patient Status Donut Breakdown */}
        <div className="bg-white border border-[#c5d7f2] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#253b8b]">
                Patient Status Breakdown
              </h3>
              <p className="text-xs text-slate-500">
                Total records: {totalBreakdown.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#eef5ff"
                  strokeWidth="16"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={`${seg.strokeLength} ${circumference}`}
                    strokeDashoffset={seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] text-slate-500">Total</span>
                <span className="text-sm font-bold text-[#253b8b]">
                  {totalBreakdown.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {current.breakdown.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-700">{item.label}</span>
                  </div>
                  <span className="font-semibold text-slate-800">
                    {item.count.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Unit / Activity Bar Chart */}
        <div className="bg-white border border-[#c5d7f2] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#253b8b]">
                Activity by Unit
              </h3>
              <p className="text-xs text-slate-500">
                Volume across clinical & support units
              </p>
            </div>
          </div>

          <div className="h-44 flex items-end justify-between gap-3 pt-4 px-1 border-b border-[#dbe4f0]">
            {current.groupBars.map((bar) => {
              const heightPct = Math.max(
                Math.round((bar.value / maxBarValue) * 100),
                8
              );
              return (
                <div
                  key={bar.label}
                  className="flex-1 flex flex-col items-center h-full justify-end group"
                >
                  <span className="text-[11px] font-semibold text-slate-600 mb-1">
                    {bar.value}
                  </span>
                  <div
                    className="w-full max-w-[36px] rounded-t-lg bg-[#0b5ed7] group-hover:bg-[#084298] transition-all"
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2.5 px-1">
            {current.groupBars.map((bar) => (
              <span
                key={bar.label}
                className="flex-1 text-center text-[11px] text-slate-500 truncate"
              >
                {bar.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: New Patients Table (Live from MongoDB) */}
      <div className="bg-white border border-[#c5d7f2] rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-[#253b8b]">New Patients</h3>
            <p className="text-xs text-slate-500">
              Recent patient registrations & screening status
            </p>
          </div>

          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search ID, name, or unit..."
            aria-label="Search patients"
            className="text-sm bg-[#f4f8fc] border border-[#dbe4f0] rounded-lg px-3 py-1.5 w-full sm:w-60 focus:outline-none focus:border-[#0b5ed7]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#dbe4f0] bg-[#eef5ff]/70 text-xs font-semibold text-[#084298]">
                <th className="py-2.5 px-3 rounded-tl-lg">Patient ID</th>
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 rounded-tr-lg">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dbe4f0] text-sm">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-sm text-slate-500"
                  >
                    Loading patients...
                  </td>
                </tr>
              ) : paginatedPatients.length > 0 ? (
                paginatedPatients.map((patient) => {
                  const status = patient.labReport?.fileName
                    ? "Active"
                    : "Pending";
                  return (
                    <tr
                      key={patient._id || patient.patientId}
                      className="hover:bg-[#f4f8fc]"
                    >
                      <td className="py-3 px-3 font-medium text-[#253b8b]">
                        {patient.patientId || patient._id}
                      </td>
                      <td className="py-3 px-3 text-slate-800">
                        {patient.name || "Unnamed Patient"}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {patient.occupation || patient.gender || "General Clinic"}
                      </td>
                      <td className="py-3 px-3 text-slate-500">
                        {formatDate(patient.createdAt)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-sm text-slate-500"
                  >
                    No matching patient records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="mt-4 pt-3 border-t border-[#dbe4f0] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Showing page{" "}
            <span className="font-semibold text-[#253b8b]">{safePage}</span> of{" "}
            <span className="font-semibold text-[#253b8b]">{totalPages}</span>
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              disabled={safePage === 1}
              aria-label="First page"
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border border-[#dbe4f0] bg-[#f4f8fc] text-slate-600 hover:bg-[#eef5ff] hover:text-[#0b5ed7] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              &laquo;
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Previous page"
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border border-[#dbe4f0] bg-[#f4f8fc] text-slate-600 hover:bg-[#eef5ff] hover:text-[#0b5ed7] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              &lsaquo;
            </button>

            <span className="px-3.5 h-8 rounded-full flex items-center justify-center text-xs font-semibold border border-[#c5d7f2] bg-[#eef5ff] text-[#253b8b] min-w-[54px]">
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Next page"
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border border-[#dbe4f0] bg-[#f4f8fc] text-slate-600 hover:bg-[#eef5ff] hover:text-[#0b5ed7] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              &rsaquo;
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage(totalPages)}
              disabled={safePage === totalPages}
              aria-label="Last page"
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border border-[#dbe4f0] bg-[#f4f8fc] text-slate-600 hover:bg-[#eef5ff] hover:text-[#0b5ed7] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              &raquo;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}