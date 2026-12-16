import React from "react";
import { motion } from "framer-motion";

const INITIAL_PATIENTS = [
  {
    patientId: "P-10021",
    name: "Usman Ahmed",
    age: 41,
    gender: "Male",
    symptoms: ["Fever", "Weight Loss", "Night Sweats", "Persistent Cough"],
    riskLevel: "High Risk",
    confidence: 88,
  },
  {
    patientId: "P-10022",
    name: "Fatima Khan",
    age: 27,
    gender: "Female",
    symptoms: ["Fatigue"],
    riskLevel: "Low Risk",
    confidence: 18,
  },
];

export default function Dashboard({
  user,
  patients = INITIAL_PATIENTS,
  onNavigate,
  onSelectPatient,
}) {
  const totalPatients = patients.length;
  const highRiskCount = patients.filter(
    (p) => p.riskLevel === "High Risk"
  ).length;
  const lowRiskCount = patients.filter(
    (p) => p.riskLevel !== "High Risk"
  ).length;

  const stats = [
    {
      label: "Total Patient Records",
      value: totalPatients,
      sub: "Active clinical entries",
    },
    {
      label: "High Risk Flagged",
      value: highRiskCount,
      sub: "Requires prompt review",
    },
    {
      label: "Low / Baseline Risk",
      value: lowRiskCount,
      sub: "Routine follow-up",
    },
  ];

  const handleOpenEntry = () => {
    if (typeof onNavigate === "function") {
      onNavigate("entry");
    }
  };

  const handleInspectPatient = (patient) => {
    if (typeof onSelectPatient === "function") {
      onSelectPatient(patient);
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="bg-white rounded-2xl border border-[#c5d7f2] p-6 shadow-2xs flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#253b8b] bg-[#eef4fd] border border-[#c5d7f2] px-2.5 py-0.5 rounded-full mb-2">
            Clinical Overview
          </span>
          <h2 className="text-xl font-extrabold text-[#111c44]">
            Welcome back,{" "}
            <span className="text-[#253b8b]">
              {user?.username || "Clinician"}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Monitor patient risk summaries and start a new patient assessment.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleOpenEntry}
          className="rounded-xl bg-[#253b8b] hover:bg-[#1c2d6b] text-white font-semibold px-5 py-2.5 text-sm shadow-sm transition cursor-pointer"
        >
          + New Patient Entry
        </motion.button>
      </motion.div>

      {/* Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 * (idx + 1) }}
            className="bg-white rounded-2xl border border-[#c5d7f2] p-5 shadow-2xs"
          >
            <div className="text-xs font-semibold text-slate-500">
              {stat.label}
            </div>
            <div className="text-3xl font-extrabold text-[#253b8b] mt-1.5">
              {stat.value}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">{stat.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Recent Patient Records Table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2 }}
        className="bg-white rounded-2xl border border-[#c5d7f2] p-6 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-[#253b8b]">
              Recent Patient Records
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Starter records ready for your friend&apos;s dashboard expansion
              and live backend data.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#253b8b] bg-[#eef4fd] border border-[#c5d7f2] px-3 py-1 rounded-full">
            {totalPatients} {totalPatients === 1 ? "Record" : "Records"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#dbe6f7] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3">Patient ID</th>
                <th className="py-3 px-3">Name</th>
                <th className="py-3 px-3">Age / Gender</th>
                <th className="py-3 px-3">Symptoms</th>
                <th className="py-3 px-3">Risk Level</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef4fd] text-xs sm:text-sm text-slate-700">
              {patients.map((patient) => {
                const isHigh = patient.riskLevel === "High Risk";
                return (
                  <tr
                    key={patient.patientId}
                    className="hover:bg-[#f4f8fe] transition"
                  >
                    <td className="py-3.5 px-3 font-bold text-[#253b8b] whitespace-nowrap">
                      {patient.patientId}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                      {patient.name}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      {patient.age} yrs • {patient.gender}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 max-w-xs truncate">
                      {Array.isArray(patient.symptoms) &&
                      patient.symptoms.length > 0
                        ? patient.symptoms.join(", ")
                        : "None listed"}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          isHigh
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-blue-50 text-[#253b8b] border-[#c5d7f2]"
                        }`}
                      >
                        {patient.riskLevel}
                        {typeof patient.confidence === "number"
                          ? ` (${patient.confidence}%)`
                          : ""}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleInspectPatient(patient)}
                        className="text-xs font-semibold text-[#253b8b] hover:underline cursor-pointer"
                      >
                        Inspect →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Clinical Decision Support Notice */}
      <div className="rounded-xl bg-[#eef4fd] border-l-4 border-[#253b8b] px-4 py-3 text-xs text-[#253b8b]">
        <strong>Decision Support Notice:</strong> XAID assists healthcare
        professionals with risk analysis and explainability; it does not replace
        professional medical diagnosis.
      </div>
    </div>
  );
}