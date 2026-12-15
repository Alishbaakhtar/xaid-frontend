import React from "react";

export default function Layout({
  user,
  activeTab,
  onNavigate,
  onLogout,
  children,
}) {
  const navItems = [
    { id: "dashboard", label: "Dashboard" },
    { id: "entry", label: "Patient Data Entry" },
    { id: "merging", label: "2-Dataset Merging & EDA" },
    { id: "xai", label: "XAI Analysis" },
  ];

  const pageTitles = {
    dashboard: "Clinical Dashboard",
    entry: "Patient Data Entry (Module 1)",
    merging: "2-Dataset Column Merging & EDA",
    xai: "Explainable AI Analysis (Module 3)",
  };

  return (
    <div className="min-h-screen flex bg-blue-50 text-slate-800">
      <aside className="w-64 bg-blue-900 text-white flex flex-col p-5 shrink-0">
        <div className="text-2xl font-bold tracking-wide">XAID</div>
        <div className="text-xs text-blue-200 mt-1 mb-7">
          Explainable AI for Transparent AIDS Diagnosis
        </div>

        <nav className="flex flex-col gap-1.5 flex-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm transition cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white font-semibold"
                    : "text-blue-100 hover:bg-blue-800"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onLogout}
          className="mt-6 w-full text-left px-3.5 py-2.5 rounded-lg text-sm bg-blue-800 hover:bg-blue-700 text-white transition cursor-pointer"
        >
          Logout
        </button>
      </aside>

      <div className="flex-1 flex flex-col p-6">
        <header className="bg-white border border-blue-100 rounded-xl px-6 py-4 mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-blue-900">
              {pageTitles[activeTab] || "XAID"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Logged in as{" "}
              <span className="font-semibold text-slate-700">
                {user?.username}
              </span>{" "}
              ({user?.role})
            </p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            White &amp; Blue Theme
          </span>
        </header>

        <main className="flex-1 space-y-5">{children}</main>

        <footer className="mt-6 rounded-lg bg-blue-50 border-l-4 border-blue-700 px-4 py-3 text-xs text-blue-950">
          <strong>Decision Support Notice:</strong> XAID assists healthcare
          professionals with risk analysis and explainability; it does not
          replace professional medical diagnosis.
        </footer>
      </div>
    </div>
  );
}