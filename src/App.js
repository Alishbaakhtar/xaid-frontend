import React, { useState } from "react";
import WelcomePage from "./components/WelcomePage";
import AboutPage from "./components/AboutPage";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import { Sidebar } from "./components/layout";

function App() {
  const [publicPage, setPublicPage] = useState("welcome"); // "welcome" | "about" | "login"
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  const pageTitles = {
    dashboard: "Clinical Dashboard",
    entry: "Patient Data Entry",
  };

  if (!user) {
    if (publicPage === "login") {
      return (
        <Login
          onLoginSuccess={(userData) => setUser(userData)}
          onBackToHome={() => setPublicPage("welcome")}
        />
      );
    }

    if (publicPage === "about") {
      return (
        <AboutPage
          onGetStarted={() => setPublicPage("login")}
          onNavigatePage={(page) => setPublicPage(page)}
        />
      );
    }

    return (
      <WelcomePage
        onGetStarted={() => setPublicPage("login")}
        onNavigatePage={(page) => setPublicPage(page)}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#e8f0fc] text-slate-800">
      <Sidebar
        activeTab={activeTab}
        onNavigate={(tab) => setActiveTab(tab)}
        onLogout={() => {
          setUser(null);
          setActiveTab("dashboard");
          setPublicPage("welcome");
        }}
      />

      <div className="flex-1 flex flex-col p-6">
        <header className="bg-white border border-[#c5d7f2] rounded-xl px-6 py-4 mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#253b8b]">
              {pageTitles[activeTab] || "XAID Workspace"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Logged in as{" "}
              <span className="font-semibold text-slate-700">
                {user?.username}
              </span>{" "}
              ({user?.role})
            </p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#eef4fd] text-[#253b8b] border border-[#c5d7f2]">
            XAID Clinical Theme
          </span>
        </header>

        <main className="flex-1 space-y-5">
          {activeTab === "dashboard" && (
            <Dashboard
              user={user}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === "entry" && (
            <div className="bg-white rounded-xl border border-[#c5d7f2] p-6">
              <h3 className="text-base font-bold text-[#253b8b]">
                Patient Data Entry
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Ready for Patient Data Entry module.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;