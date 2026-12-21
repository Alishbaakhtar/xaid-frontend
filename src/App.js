import React, { useState } from "react";
import WelcomePage from "./components/WelcomePage";
import AboutPage from "./components/AboutPage";
import Login from "./components/Login";
import Signup from "./components/Signup";
import VerifyEmail from "./components/VerifyEmail";
import ForgotPassword from "./components/ForgotPassword";
import Dashboard from "./components/Dashboard";
import { Sidebar, Footer } from "./components/layout";
import Settings from "./components/Settings";
import PatientDataEntry from "./components/PatientDataEntry";
import PatientPortal from "./components/PatientPortal";
import AdminDashboard from "./components/AdminDashboard";
import DoctorScheduleManager from "./components/DoctorScheduleManager";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const normalizeUsername = (val) =>
  typeof val === "string" ? val.trim().toLowerCase() : "";

function App() {
  const [publicPage, setPublicPage] = useState("welcome");
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [registeredUsernames, setRegisteredUsernames] = useState([]);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);

  const role = user?.role || "Doctor";
  const isPatient = role === "Patient";
  const isAdmin = role === "Admin";
  const doctorApprovalStatus =
    user?.doctorApprovalStatus || (role === "Doctor" ? "approved" : "approved");
  const isApprovedDoctor =
    role === "Doctor" &&
    String(doctorApprovalStatus).toLowerCase() === "approved";

  const effectiveTab = isPatient
    ? activeTab === "settings"
      ? "settings"
      : "reports"
    : isAdmin
    ? activeTab === "settings"
      ? "settings"
      : "admin"
    : activeTab === "admin" || activeTab === "reports"
    ? "dashboard"
    : activeTab === "schedule" && !isApprovedDoctor
    ? "dashboard"
    : activeTab;

  const pageTitles = {
    dashboard: "Clinical Dashboard",
    admin: "Administration Panel",
    reports: "My Reports (Patient Portal)",
    entry: "Patient Data Entry (Module 1)",
    schedule: "Availability Schedule",
    merging: "2-Dataset Column Merging & EDA",
    xai: "Explainable AI Analysis (Module 3)",
    settings: "Account Settings",
  };

  if (!user) {
    if (publicPage === "verify-email") {
      return (
        <VerifyEmail
          email={pendingVerificationEmail}
          onVerifyEmail={async ({ email, code }) => {
            const res = await fetch(`${API_BASE_URL}/api/auth/verify-email`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, code }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.message || "Could not verify email");
            }
            return data;
          }}
          onResendCode={async ({ email }) => {
            const res = await fetch(
              `${API_BASE_URL}/api/auth/resend-verification`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
              }
            );
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.message || "Could not resend code");
            }
            return data;
          }}
          onVerified={() => {
            setPendingVerificationEmail("");
            setPublicPage("login");
          }}
          onBackToLogin={() => setPublicPage("login")}
          onBackToHome={() => setPublicPage("welcome")}
        />
      );
    }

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

            const emailToVerify = String(
              data?.user?.email || signupData.email || ""
            ).trim();
            setPendingVerificationEmail(emailToVerify);

            if (data?.user?.isEmailVerified !== true) {
              setPublicPage("verify-email");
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
            const cleanIdentifier = String(username || "").trim();
            const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                username: cleanIdentifier,
                password,
              }),
            });
            const data = await res.json();

            if (!res.ok) {
              if (
                res.status === 403 &&
                data?.code === "EMAIL_NOT_VERIFIED"
              ) {
                setPendingVerificationEmail(
                  String(
                    data.email ||
                      (cleanIdentifier.includes("@") ? cleanIdentifier : "")
                  ).trim()
                );
                setPublicPage("verify-email");
                return;
              }
              const err = new Error(
                data.message || "Invalid username or password"
              );
              err.code = data?.code || data?.errorCode || "";
              err.rejectionReason = data?.rejectionReason || "";
              err.data = data;
              throw err;
            }

            if (data?.user && data.user.isEmailVerified === false) {
              setPendingVerificationEmail(String(data.user.email || "").trim());
              setPublicPage("verify-email");
              return;
            }

            const loggedInRole = data?.user?.role || "Doctor";
            setUser(data.user);
            setActiveTab(
              loggedInRole === "Admin"
                ? "admin"
                : loggedInRole === "Patient"
                ? "reports"
                : "dashboard"
            );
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
        role={role}
        doctorApprovalStatus={doctorApprovalStatus}
        activeTab={effectiveTab}
        onNavigate={(tab) => {
          if (isPatient && tab !== "reports" && tab !== "settings") {
            setActiveTab("reports");
            return;
          }
          if (isAdmin && tab !== "admin" && tab !== "settings") {
            setActiveTab("admin");
            return;
          }
          if (!isAdmin && tab === "admin") {
            setActiveTab("dashboard");
            return;
          }
          if (tab === "schedule" && !isApprovedDoctor) {
            setActiveTab("dashboard");
            return;
          }
          setActiveTab(tab);
        }}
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
              {pageTitles[effectiveTab] || "XAID Workspace"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Logged in as{" "}
              <span className="font-semibold text-slate-700">
                {user?.username}
              </span>{" "}
              ({role})
            </p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#eef4fd] text-[#253b8b] border border-[#c5d7f2]">
            {isAdmin
              ? "Admin Console"
              : isPatient
              ? "Patient Portal"
              : "XAID Clinical Theme"}
          </span>
        </header>

        <main className="flex-1 space-y-5">
          {effectiveTab === "settings" ? (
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
          ) : isAdmin ? (
            <AdminDashboard currentUser={user} apiBaseUrl={API_BASE_URL} />
          ) : isPatient ? (
            <PatientPortal user={user} />
          ) : effectiveTab === "dashboard" ? (
            <Dashboard
              key={dashboardRefreshKey}
              user={user}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          ) : effectiveTab === "entry" ? (
            <PatientDataEntry
              doctorId={user?._id || user?.id || null}
              doctorName={user?.name || user?.username || ""}
              onNavigate={(tab) => setActiveTab(tab)}
              onPatientCreated={() => setDashboardRefreshKey((k) => k + 1)}
            />
          ) : effectiveTab === "schedule" ? (
            <DoctorScheduleManager
              currentUser={user}
              apiBaseUrl={API_BASE_URL}
            />
          ) : (
            <div className="bg-white rounded-xl border border-[#c5d7f2] p-6">
              <h3 className="text-base font-bold text-[#253b8b]">
                {pageTitles[effectiveTab] || "XAID Module"}
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Role: {role} | Active Tab: {effectiveTab}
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