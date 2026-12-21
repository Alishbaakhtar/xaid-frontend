import React, { useState } from "react";
import { motion } from "framer-motion";

export default function Sidebar({
  role = "Doctor",
  doctorApprovalStatus = "approved",
  activeTab = "dashboard",
  onNavigate,
  onOpenSettings,
  onLogout,
}) {
  const [collapsed, setCollapsed] = useState(false);

  const normalizedRole = String(role || "Doctor").trim();
  const isApprovedDoctor =
    normalizedRole === "Doctor" &&
    String(doctorApprovalStatus || "approved").toLowerCase() === "approved";

  const navItems =
    normalizedRole === "Admin"
      ? [{ id: "admin", label: "Admin Panel" }]
      : normalizedRole === "Patient"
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
    <motion.aside
      animate={{ width: collapsed ? 68 : 272 }}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      className={`bg-gradient-to-b from-[#253b8b] via-[#20347c] to-[#17255a] text-white flex flex-col shrink-0 border-r border-white/10 shadow-xl select-none overflow-hidden ${
        collapsed ? "items-center py-4 px-2" : "justify-between p-5"
      }`}
    >
      {collapsed ? (
        /* Only Hamburger Icon Visible When Collapsed */
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Open sidebar"
          title="Open sidebar"
          className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <span className="h-0.5 w-5 bg-white rounded-full" />
          <span className="h-0.5 w-5 bg-white rounded-full" />
          <span className="h-0.5 w-5 bg-white rounded-full" />
        </button>
      ) : (
        <>
          <div>
            {/* Top Row: Bigger XAID Logo + Hamburger Toggle */}
            <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/10">
              <div className="flex items-center gap-3 min-w-0">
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

              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Close sidebar"
                title="Close sidebar"
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
              >
                <span className="h-0.5 w-5 bg-white rounded-full" />
                <span className="h-0.5 w-5 bg-white rounded-full" />
                <span className="h-0.5 w-5 bg-white rounded-full" />
              </button>
            </div>

            {/* Subtitle */}
            <div className="text-xs text-blue-100/80 mt-3.5 mb-5 px-1 leading-relaxed">
              Explainable AI for Transparent AIDS Diagnosis
            </div>

            {/* Navigation Tabs */}
            <nav className="mt-4 flex flex-col gap-2">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleTabClick(item.id)}
                    className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer overflow-hidden ${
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

                    <span
                      className={`relative z-10 w-2 h-2 rounded-full shrink-0 ${
                        isActive
                          ? "bg-[#253b8b] shadow-[0_0_10px_#253b8b]"
                          : "bg-blue-200/60"
                      }`}
                    />

                    <span className="relative z-10 truncate text-left">
                      {item.label}
                    </span>
                  </motion.button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Actions: Settings Above Logout (Matched Alignment) */}
          <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSettingsClick}
              className={`relative w-full flex items-center justify-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer overflow-hidden ${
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
                className="relative z-10 w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1-2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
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
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Logout</span>
            </motion.button>
          </div>
        </>
      )}
    </motion.aside>
  );
}