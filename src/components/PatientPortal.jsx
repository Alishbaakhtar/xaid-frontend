import React, { useEffect, useMemo, useState } from "react";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const CLINICAL_DISCLAIMER =
  "Decision Support Notice: This report is generated to assist healthcare professionals and does not replace professional medical diagnosis, clinical evaluation, or confirmatory laboratory testing.";

function formatReportDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getRiskLabel(riskLevel) {
  const raw = String(riskLevel || "").trim();
  return raw || "Pending Review";
}

function getRiskBadgeStyle(riskLevel) {
  const normalized = String(riskLevel || "").toLowerCase();
  if (normalized.includes("high")) {
    return "bg-red-50 text-red-700 border-red-200";
  }
  if (normalized.includes("moderate")) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (normalized.includes("low")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  return "bg-[#eef4fd] text-[#253b8b] border-[#c5d7f2]";
}

function getRiskGaugeFillStyle(riskLevel) {
  const normalized = String(riskLevel || "").toLowerCase();
  if (normalized.includes("high")) return "bg-red-600";
  if (normalized.includes("moderate")) return "bg-amber-500";
  if (normalized.includes("low")) return "bg-emerald-600";
  return "bg-[#253b8b]";
}

function getRiskPercent(report) {
  const raw =
    report?.probability ?? report?.confidenceScore ?? report?.confidence ?? 0;
  const num = Number(raw);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num <= 1 ? num * 100 : num)));
}

function buildReportDownloadText(report, patientEmail) {
  const riskPercent = getRiskPercent(report);
  const riskLabel = getRiskLabel(report?.riskLevel);
  const lines = [
    "XAID — PATIENT ASSESSMENT REPORT",
    "Explainable AI for Transparent AIDS Diagnosis",
    "==========================================",
    `Patient Email: ${patientEmail || report?.email || report?.patientEmail || "—"}`,
    `Report ID: ${report?.patientId || report?._id || report?.id || "—"}`,
    `Assessment Date: ${formatReportDate(report?.createdAt || report?.date)}`,
    `Doctor: ${report?.doctorName || "Assigned Specialist"}`,
    `Risk Level: ${riskLabel}`,
    `Probability / Confidence Indicator: ${riskPercent}%`,
    "",
    "Summary:",
    report?.summary ||
      report?.explanationSummary ||
      "Your attending doctor has recorded this assessment for your records.",
    "",
    CLINICAL_DISCLAIMER,
  ];
  return lines.join("\n");
}

export default function PatientPortal({ user }) {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const patientEmail = useMemo(
    () => String(user?.email || "").trim().toLowerCase(),
    [user]
  );

  useEffect(() => {
    let active = true;

    async function loadReports() {
      setIsLoading(true);
      setError("");

      try {
        const query = patientEmail
          ? `?email=${encodeURIComponent(patientEmail)}`
          : "";
        const res = await fetch(`${API_BASE_URL}/api/patients/my-reports${query}`, {
          headers: {
            "Content-Type": "application/json",
            ...(patientEmail ? { "x-user-email": patientEmail } : {}),
            ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {}),
          },
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || "Could not load your reports.");
        }

        const data = await res.json();
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.reports)
          ? data.reports
          : [];

        if (!active) return;
        setReports(list);
        setSelectedReport(list[0] || null);
      } catch (err) {
        if (!active) return;
        setReports([]);
        setSelectedReport(null);
        setError(err?.message || "Unable to fetch reports right now.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadReports();
    return () => {
      active = false;
    };
  }, [patientEmail, user?.token]);

  const handleDownloadReport = (report) => {
    if (!report) return;
    const content = buildReportDownloadText(report, patientEmail);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const idPart = report?.patientId || report?._id || "report";
    link.href = url;
    link.download = `XAID-Report-${idPart}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const activePercent = getRiskPercent(selectedReport);
  const activeRiskLabel = getRiskLabel(selectedReport?.riskLevel);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#c5d7f2] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#eef4fd] text-[#253b8b] border border-[#c5d7f2]">
            Patient Portal • Read-Only
          </span>
          <h3 className="text-xl font-bold text-[#111c44] mt-2">My Reports</h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Showing only reports linked to{" "}
            <span className="font-semibold text-slate-800">
              {patientEmail || "your verified account"}
            </span>
            .
          </p>
        </div>

        <div className="bg-[#f5f9ff] border border-[#c5d7f2] rounded-xl px-4 py-3 text-right shrink-0">
          <div className="text-[11px] uppercase tracking-wide text-slate-500 font-semibold">
            Available Reports
          </div>
          <div className="text-2xl font-extrabold text-[#253b8b]">
            {reports.length}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white border border-[#c5d7f2] rounded-2xl p-8 text-center text-sm text-slate-600">
          Loading your reports...
        </div>
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-sm text-red-700">
          {error}
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white border border-[#c5d7f2] rounded-2xl p-8 text-center">
          <h4 className="text-base font-bold text-[#111c44]">
            No reports are available yet.
          </h4>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Once your doctor records an assessment using your verified email
            address, it will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-[#c5d7f2] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#e2ecfa] flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#253b8b]">
                Assessment Reports
              </h4>
              <span className="text-xs text-slate-500">
                Select a row to preview
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#f5f9ff] text-slate-600 text-xs border-b border-[#e2ecfa]">
                    <th className="py-3 px-4 font-semibold">Date</th>
                    <th className="py-3 px-4 font-semibold">Doctor</th>
                    <th className="py-3 px-4 font-semibold">Risk Level</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef4fd]">
                  {reports.map((report, index) => {
                    const key = report?._id || report?.id || index;
                    const isSelected = selectedReport === report;
                    const riskLabel = getRiskLabel(report?.riskLevel);

                    return (
                      <tr
                        key={key}
                        onClick={() => setSelectedReport(report)}
                        className={`cursor-pointer transition ${
                          isSelected ? "bg-[#eef4fd]/80" : "hover:bg-[#f8fbff]"
                        }`}
                      >
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {formatReportDate(report?.createdAt || report?.date)}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-800">
                          {report?.doctorName || "Assigned Specialist"}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getRiskBadgeStyle(
                              riskLabel
                            )}`}
                          >
                            {riskLabel}
                          </span>
                        </td>
                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap space-x-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedReport(report)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#c5d7f2] text-[#253b8b] hover:bg-[#eef4fd] cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadReport(report)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#253b8b] text-white hover:bg-[#1c2e6e] cursor-pointer"
                          >
                            Download
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#c5d7f2] rounded-2xl p-6 space-y-5">
            {selectedReport ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Report Summary
                    </div>
                    <h4 className="text-lg font-bold text-[#111c44]">
                      {selectedReport?.patientId || "Assessment Record"}
                    </h4>
                  </div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getRiskBadgeStyle(
                      activeRiskLabel
                    )}`}
                  >
                    {activeRiskLabel}
                  </span>
                </div>

                <div className="bg-[#f5f9ff] border border-[#c5d7f2] rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Risk Gauge • {activeRiskLabel}</span>
                    <span className="text-[#253b8b]">{activePercent}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Risk level ${activeRiskLabel}`}
                    aria-valuenow={activePercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="w-full h-3 rounded-full bg-white border border-[#c5d7f2] overflow-hidden"
                  >
                    <div
                      className={`h-full transition-all ${getRiskGaugeFillStyle(
                        activeRiskLabel
                      )}`}
                      style={{ width: `${activePercent}%` }}
                    />
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#f8fbff] border border-[#e2ecfa] rounded-xl p-3">
                    <dt className="text-slate-500">Assessment Date</dt>
                    <dd className="font-semibold text-slate-800 mt-0.5">
                      {formatReportDate(
                        selectedReport?.createdAt || selectedReport?.date
                      )}
                    </dd>
                  </div>
                  <div className="bg-[#f8fbff] border border-[#e2ecfa] rounded-xl p-3">
                    <dt className="text-slate-500">Attending Doctor</dt>
                    <dd className="font-semibold text-slate-800 mt-0.5">
                      {selectedReport?.doctorName || "Assigned Specialist"}
                    </dd>
                  </div>
                </dl>

                <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-[#f8fbff] border border-[#e2ecfa] rounded-xl p-4">
                  {selectedReport?.summary ||
                    selectedReport?.explanationSummary ||
                    "Your clinical summary has been recorded. Please discuss detailed findings with your attending doctor."}
                </div>

                <button
                  type="button"
                  onClick={() => handleDownloadReport(selectedReport)}
                  className="w-full rounded-xl bg-[#253b8b] hover:bg-[#1c2e6e] text-white font-semibold py-2.5 text-sm transition cursor-pointer"
                >
                  Download Report
                </button>
              </>
            ) : null}

            <div className="rounded-xl bg-[#eef4fd] border border-[#c5d7f2] p-3.5 text-[11px] text-slate-700 leading-relaxed">
              {CLINICAL_DISCLAIMER}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}