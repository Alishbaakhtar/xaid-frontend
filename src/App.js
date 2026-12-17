import React, { useState } from "react";
import WelcomePage from "./components/WelcomePage";
import AboutPage from "./components/AboutPage";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import Dashboard from "./components/Dashboard";
import { Sidebar, Footer } from "./components/layout";
import Settings from "./components/Settings";
import PatientDataEntry from "./components/PatientDataEntry";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const normalizeUsername = (val) =>
  typeof val === "string" ? val.trim().toLowerCase() : "";

function App() {
  const [publicPage, setPublicPage] = useState("welcome");
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [registeredUsernames, setRegisteredUsernames] = useState([]);
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);

  const pageTitles = {
    dashboard: "Clinical Dashboard",
    entry: "Patient Data Entry (Module 1)",
    merging: "2-Dataset Column Merging & EDA",
    xai: "Explainable AI Analysis (Module 3)",
    settings: "Account Settings",
  };

  if (!user) {
    if (publicPage === "signup") {
      return (
        <Signup
          existingUsernames={registeredUsernames}
          onSignupSuccess={async (signupData) => {
            const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(signupData),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.message || "Could not create account");
            }

            const cleanUsername = String(
              data?.user?.username || signupData.username || ""
            ).trim();
            if (cleanUsername) {
              setRegisteredUsernames((prev) =>
                prev.some(
                  (u) =>
                    normalizeUsername(u) === normalizeUsername(cleanUsername)
                )
                  ? prev
                  : [...prev, cleanUsername]
              );
            }
          }}
          onBackToLogin={() => setPublicPage("login")}
          onNavigateToLogin={() => setPublicPage("login")}
          onBackToHome={() => setPublicPage("welcome")}
        />
      );
    }

    if (publicPage === "forgot-password") {
      return (
        <ForgotPassword
          onRequestResetCode={async ({ email }) => {
            const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.message || "Could not send reset code");
            }
            return data;
          }}
          onResetPassword={async ({ email, resetCode, newPassword }) => {
            const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, resetCode, newPassword }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.message || "Could not reset password");
            }
            return data;
          }}
          onBackToLogin={() => setPublicPage("login")}
          onBackToHome={() => setPublicPage("welcome")}
        />
      );
    }

    if (publicPage === "login") {
      return (
        <Login
          onLoginSuccess={async ({ username, password }) => {
            const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                username: String(username || "").trim(),
                password,
              }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.message || "Invalid username or password");
            }
            setUser(data.user);
            setActiveTab("dashboard");
          }}
          onCreateAccount={() => setPublicPage("signup")}
          onOpenForgotPassword={() => setPublicPage("forgot-password")}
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
              ({user?.role || "Doctor"})
            </p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#eef4fd] text-[#253b8b] border border-[#c5d7f2]">
            XAID Clinical Theme
          </span>
        </header>

        <main className="flex-1 space-y-5">
          {activeTab === "settings" ? (
            <Settings
              user={user}
              onChangePassword={async ({
                username,
                currentPassword,
                newPassword,
              }) => {
                const res = await fetch(
                  `${API_BASE_URL}/api/auth/change-password`,
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      username,
                      currentPassword,
                      newPassword,
                    }),
                  }
                );
                const data = await res.json();
                if (!res.ok) {
                  throw new Error(data.message || "Could not change password");
                }
                return data;
              }}
            />
          ) : activeTab === "dashboard" ? (
            <Dashboard
              key={dashboardRefreshKey}
              user={user}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          ) : activeTab === "entry" ? (
            <PatientDataEntry
              doctorId={user?._id || user?.id || null}
              onNavigate={(tab) => setActiveTab(tab)}
              onPatientCreated={() => setDashboardRefreshKey((k) => k + 1)}
            />
          ) : (
            <div className="bg-white rounded-xl border border-[#c5d7f2] p-6">
              <h3 className="text-base font-bold text-[#253b8b]">
                {pageTitles[activeTab] || "XAID Module"}
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Role: {user?.role || "Doctor"} | Active Tab: {activeTab}
              </p>
            </div>
          )}
        </main>

        <Footer variant="app" />
      </div>
    </div>
  );
}

export default App;