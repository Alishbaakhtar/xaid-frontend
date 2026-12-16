import React, { useState } from "react";
import { motion } from "framer-motion";

const PERIOD_DATA = {
  "Last Week": {
    summary: [
      {
        label: "Total Patients",
        value: "3,550",
        delta: "+4.8% vs prior week",
        positive: true,
        icon: "patients",
      },
      {
        label: "Appointments",
        value: "1,079",
        delta: "-2.1% vs prior week",
        positive: false,
        icon: "appointments",
      },
      {
        label: "Screened Cases",
        value: "412",
        delta: "+6.4% vs prior week",
        positive: true,
        icon: "screened",
      },
    ],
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
    newPatients: [
      {
        id: "PT-1042",
        name: "Ayesha Tariq",
        department: "Diagnostic Lab",
        status: "Active",
        date: "Today",
      },
      {
        id: "PT-1041",
        name: "Hamza Siddiqui",
        department: "General Clinic",
        status: "Active",
        date: "Yesterday",
      },
      {
        id: "PT-1040",
        name: "Zainab Malik",
        department: "Follow-up Care",
        status: "Pending",
        date: "2 days ago",
      },
    ],
  },
  "Last Month": {
    summary: [
      {
        label: "Total Patients",
        value: "14,280",
        delta: "+11.2% vs prior month",
        positive: true,
        icon: "patients",
      },
      {
        label: "Appointments",
        value: "4,390",
        delta: "+3.5% vs prior month",
        positive: true,
        icon: "appointments",
      },
      {
        label: "Screened Cases",
        value: "1,685",
        delta: "+9.1% vs prior month",
        positive: true,
        icon: "screened",
      },
    ],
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
    newPatients: [
      {
        id: "PT-1039",
        name: "Bilal Ahmed",
        department: "Diagnostic Lab",
        status: "Active",
        date: "Dec 10",
      },
      {
        id: "PT-1038",
        name: "Hina Mahmood",
        department: "General Clinic",
        status: "Active",
        date: "Dec 06",
      },
      {
        id: "PT-1037",
        name: "Usman Raza",
        department: "Follow-up Care",
        status: "Pending",
        date: "Dec 02",
      },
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

export default function Dashboard({ onNavigate }) {
  const [range, setRange] = useState("Last Week");
  const [search, setSearch] = useState("");

  const current = PERIOD_DATA[range] || PERIOD_DATA["Last Week"];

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

  const filteredPatients = current.newPatients.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.department.toLowerCase().includes(q)
    );
  });

  const handleExportCsv = () => {
    const rows = [
      ["Patient ID", "Name", "Department", "Status", "Date"],
      ...filteredPatients.map((p) => [
        p.id,
        p.name,
        p.department,
        p.status,
        p.date,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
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
      {/* Top Toolbar: Filter, New Entry CTA & Export */}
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

      {/* Top KPI Cards (Total Doctors & Total Earnings removed) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {current.summary.map((card) => (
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

      {/* Bottom Section: Expanded New Patients Table (Top Doctors removed) */}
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
            onChange={(e) => setSearch(e.target.value)}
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
              {filteredPatients.length > 0 ? (
                filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-[#f4f8fc]">
                    <td className="py-3 px-3 font-medium text-[#253b8b]">
                      {patient.id}
                    </td>
                    <td className="py-3 px-3 text-slate-800">{patient.name}</td>
                    <td className="py-3 px-3 text-slate-600">
                      {patient.department}
                    </td>
                    <td className="py-3 px-3 text-slate-500">{patient.date}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          patient.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {patient.status}
                      </span>
                    </td>
                  </tr>
                ))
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
      </div>
    </div>
  );
}