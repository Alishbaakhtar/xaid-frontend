import React, { useState } from "react";
import WelcomePage from "./components/WelcomePage";
import AboutPage from "./components/AboutPage";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import Dashboard from "./components/Dashboard";
import { Sidebar, Footer } from "./components/layout";

const normalizeUsername = (val) =>
  typeof val === "string" ? val.trim().toLowerCase() : "";

function App() {
  // Public pages: "welcome" | "about" | "login" | "signup" | "forgot-password"
  const [publicPage, setPublicPage] = useState("welcome");
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [registeredUsernames, setRegisteredUsernames] = useState([]);

  const pageTitles = {
    dashboard: "Clinical Dashboard",
    entry: "Patient Data Entry (Module 1)",
    merging: "2-Dataset Column Merging & EDA",
    xai: "Explainable AI Analysis (Module 3)",
  };

  if (!user) {
    if (publicPage === "signup") {
      return (
        <Signup
          existingUsernames={registeredUsernames}
          onSignupSuccess={async (signupData) => {
            // Replace with your backend API call: POST /api/auth/signup
            const cleanUsername = signupData.username.trim();
            setRegisteredUsernames((prev) =>
              prev.some(
                (u) => normalizeUsername(u) === normalizeUsername(cleanUsername)
              )
                ? prev
                : [...prev, cleanUsername]
            );
            setPublicPage("login");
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
          onRequestResetCode={async ({ username }) => {
            const res = await fetch("/api/auth/forgot-password", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ username }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.message || "Could not send reset code");
            }
            return data;
          }}
          onResetPassword={async ({ username, resetCode, newPassword }) => {
            const res = await fetch("/api/auth/reset-password", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ username, resetCode, newPassword }),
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
          onLoginSuccess={(userData) => {
            setUser(userData);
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
          {activeTab === "dashboard" ? (
            <Dashboard
              user={user}
              onNavigate={(tab) => setActiveTab(tab)}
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