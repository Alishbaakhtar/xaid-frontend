import React from "react";
import { motion } from "framer-motion";

const ADMIN_NAV_ITEMS = [
  { id: "users", label: "User Management" },
  { id: "approvals", label: "Doctor Approvals", showBadge: true },
  { id: "schedules", label: "Doctor Schedules" },
  { id: "reports", label: "Reports" },
];

export default function Sidebar({
  role = "Doctor",
  doctorApprovalStatus = "approved",
  activeTab = "dashboard",
  adminSection = "users",
  pendingDoctorCount = 0,
  onNavigate,
  onSelectAdminSection,
  onOpenSettings,
  onLogout,
}) {
  const normalizedRole = String(role || "Doctor").trim().toLowerCase();
  const isAdmin = normalizedRole === "admin";
  const isPatient = normalizedRole === "patient";
  const isApprovedDoctor =
    normalizedRole === "doctor" &&
    String(doctorApprovalStatus || "approved").trim().toLowerCase() ===
      "approved";

  const navItems = isAdmin
    ? ADMIN_NAV_ITEMS
    : isPatient
    ? [{ id: "reports", label: "My Reports" }]
    : [
        { id: "dashboard", label: "Dashboard" },
        { id: "entry", label: "Patient Data Entry" },
        ...(isApprovedDoctor
          ? [{ id: "schedule", label: "Availability Schedule" }]
          : []),
      ];

  const isSettingsActive = activeTab === "settings";

  const handleTabClick = (id) => {
    if (isAdmin) {
      if (typeof onSelectAdminSection === "function") {
        onSelectAdminSection(id);
      }
      if (typeof onNavigate === "function") {
        onNavigate("admin");
      }
      return;
    }

    if (id === "admin") return;
    if (typeof onNavigate === "function") {
      onNavigate(id);
    }
  };

  const handleSettingsClick = () => {
    if (typeof onOpenSettings === "function") {
      onOpenSettings();
    } else if (typeof onNavigate === "function") {
      onNavigate("settings");
    }
  };

  return (
    <aside className="w-[272px] h-screen shrink-0 bg-gradient-to-b from-[#253b8b] via-[#20347c] to-[#17255a] text-white flex flex-col justify-between p-5 border-r border-white/10 shadow-xl select-none overflow-y-auto">
      <div>
        {/* Top Row: XAID Logo */}
        <div className="flex items-center gap-3 pb-5 border-b border-white/10">
          <svg
            className="w-10 h-10 text-white shrink-0 drop-shadow-[0_0_10px_rgba(147,197,253,0.55)]"
            viewBox="0 0 36 42"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M18 3C12.5 3 8.5 7 8.5 12.2C8.5 16.5 11.8 20.5 18 26.8L26.5 36.5L31 32.5L21.5 22C25.3 18.2 27.5 15.1 27.5 12.2C27.5 7 23.5 3 18 3ZM18 8.2C20.5 8.2 22.2 9.9 22.2 12.2C22.2 13.8 20.8 15.8 18 18.6C15.2 15.8 13.8 13.8 13.8 12.2C13.8 9.9 15.5 8.2 18 8.2Z"
              fill="currentColor"
            />
            <path
              d="M14.3 23.2L5 32.5L9.5 36.5L17.8 27.2L14.3 23.2Z"
              fill="#93c5fd"
            />
          </svg>

          <span className="text-2xl font-extrabold tracking-wide text-white truncate">
            XAID
          </span>
        </div>

        {/* Subtitle */}
        <div className="text-xs text-blue-100/80 mt-3.5 mb-5 px-1 leading-relaxed">
          Explainable AI for Transparent AIDS Diagnosis
        </div>

        {/* Navigation Tabs */}
        <nav className="mt-4 flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = isAdmin
              ? !isSettingsActive && adminSection === item.id
              : activeTab === item.id;

            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => handleTabClick(item.id)}
                className={`relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer overflow-hidden ${
                  isActive
                    ? "text-[#17255a] font-bold shadow-[0_0_20px_rgba(147,197,253,0.65)]"
                    : "text-blue-50/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeSidebarGlow"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-white via-[#eef5ff] to-[#dbeafe] rounded-xl"
                  />
                )}

                <span className="relative z-10 flex items-center gap-3 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isActive
                        ? "bg-[#253b8b] shadow-[0_0_10px_#253b8b]"
                        : "bg-blue-200/60"
                    }`}
                  />
                  <span className="truncate text-left">{item.label}</span>
                </span>

                {item.showBadge && (
                  <span
                    className={`relative z-10 text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? "bg-[#253b8b] text-white"
                        : "bg-white/15 text-blue-100"
                    }`}
                  >
                    {pendingDoctorCount}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions: Settings Above Logout */}
      <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleSettingsClick}
          className={`relative w-full flex items-center justify-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
            isSettingsActive
              ? "text-[#17255a] font-bold shadow-[0_0_20px_rgba(147,197,253,0.65)]"
              : "bg-white/10 hover:bg-white/15 border border-white/15 text-white"
          }`}
        >
          {isSettingsActive && (
            <motion.span
              layoutId="activeSidebarGlow"
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 30,
              }}
              className="absolute inset-0 bg-gradient-to-r from-white via-[#eef5ff] to-[#dbeafe] rounded-xl"
            />
          )}

         <svg
            className="relative z-10 w-[18px] h-[18px] shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M10.45 2.75a1.6 1.6 0 0 1 3.1 0l.26 1.18a1.6 1.6 0 0 0 2.34 1.04l1.04-.6a1.6 1.6 0 0 1 2.19.58l1.55 2.68a1.6 1.6 0 0 1-.58 2.19l-1.04.6a1.6 1.6 0 0 0 0 2.36l1.04.6a1.6 1.6 0 0 1 .58 2.19l-1.55 2.68a1.6 1.6 0 0 1-2.19.58l-1.04-.6a1.6 1.6 0 0 0-2.34 1.04l-.26 1.18a1.6 1.6 0 0 1-3.1 0l-.26-1.18a1.6 1.6 0 0 0-2.34-1.04l-1.04.6a1.6 1.6 0 0 1-2.19-.58l-1.55-2.68a1.6 1.6 0 0 1 .58-2.19l1.04-.6a1.6 1.6 0 0 0 0-2.36l-1.04-.6a1.6 1.6 0 0 1-.58-2.19l1.55-2.68a1.6 1.6 0 0 1 2.19-.58l1.04.6a1.6 1.6 0 0 0 2.34-1.04l.26-1.18Z"
              fill="currentColor"
              fillOpacity="0.18"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <circle
              cx="12"
              cy="12"
              r="3.1"
              fill={isSettingsActive ? "#eef5ff" : "#1d3073"}
              stroke="currentColor"
              strokeWidth="1.75"
            />
          </svg>

          <span className="relative z-10">Settings</span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.97 }}
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-red-500/25 hover:border-red-300/40 border border-white/15 text-white transition cursor-pointer"
        >
          <svg
            className="w-4 h-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Logout</span>
        </motion.button>
      </div>
    </aside>
  );
}