import React, { useState } from "react";
import { motion } from "framer-motion";

const DEFAULT_ROLE = "Doctor";
const ALPHANUMERIC_REGEX = /^[a-zA-Z0-9]+$/;
const USERNAME_MIN = 3;
const USERNAME_MAX = 24;
const PASSWORD_MIN = 6;
const PASSWORD_MAX = 32;

const GATE_META = {
  EMAIL_NOT_VERIFIED: {
    tone: "amber",
    title: "Email Verification Required",
    fallback: "Verify your 6-digit email code before logging in.",
  },
  DOCTOR_PENDING_APPROVAL: {
    tone: "amber",
    title: "Doctor Approval Pending",
    fallback:
      "Your doctor registration is awaiting administrator approval before you can sign in.",
  },
  DOCTOR_NOT_APPROVED: {
    tone: "amber",
    title: "Doctor Account Not Approved",
    fallback: "Your doctor account is not yet approved for clinical access.",
  },
  DOCTOR_REJECTED: {
    tone: "red",
    title: "Doctor Registration Rejected",
    fallback: "Your doctor registration was rejected by an administrator.",
  },
  ACCOUNT_DEACTIVATED: {
    tone: "red",
    title: "Account Deactivated",
    fallback:
      "This account has been deactivated. Contact an administrator to restore access.",
  },
};

function parseGateAlert(err) {
  const code = err?.code || err?.errorCode || err?.data?.code || "";
  const rejectionReason =
    err?.rejectionReason || err?.data?.rejectionReason || "";
  const preset = GATE_META[code];

  if (preset) {
    const reasonText =
      code === "DOCTOR_REJECTED" && rejectionReason
        ? ` Reason: ${rejectionReason}`
        : "";
    return {
      tone: preset.tone,
      title: preset.title,
      message: `${err?.message || preset.fallback}${reasonText}`,
      code,
    };
  }

  return {
    tone: "red",
    title: "Sign-in Failed",
    message:
      err?.message ||
      "Unable to sign in right now. Please check your credentials and try again.",
    code,
  };
}

export default function Login({
  onLoginSuccess,
  onBackToHome,
  onOpenForgotPassword,
  onOpenChangePassword,
  onCreateAccount,
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [gateAlert, setGateAlert] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = (fieldName, rawValue) => {
    const trimmed = typeof rawValue === "string" ? rawValue.trim() : "";

    if (fieldName === "username") {
      if (!trimmed) {
        return "Please fill this field";
      }
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (trimmed.length < USERNAME_MIN || trimmed.length > USERNAME_MAX) {
        return `Username must be ${USERNAME_MIN}–${USERNAME_MAX} characters`;
      }
      return "";
    }

    if (fieldName === "password") {
      if (!trimmed) {
        return "Please fill this field";
      }
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (trimmed.length < PASSWORD_MIN || trimmed.length > PASSWORD_MAX) {
        return `Password must be ${PASSWORD_MIN}–${PASSWORD_MAX} characters`;
      }
      return "";
    }

    return "";
  };

  const validateForm = () => {
    const nextErrors = {};

    const usernameError = validateField("username", username);
    if (usernameError) nextErrors.username = usernameError;

    const passwordError = validateField("password", password);
    if (passwordError) nextErrors.password = passwordError;

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFieldBlur = (fieldName, value) => {
    const message = validateField(fieldName, value);
    setErrors((prev) => {
      if (!message) {
        const updated = { ...prev };
        delete updated[fieldName];
        return updated;
      }
      return { ...prev, [fieldName]: message };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setGateAlert(null);
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (typeof onLoginSuccess === "function") {
        await onLoginSuccess({
          username: username.trim(),
          password,
          role: DEFAULT_ROLE,
        });
      }
    } catch (err) {
      const parsed = parseGateAlert(err);
      setGateAlert(parsed);
      setErrors((prev) => ({
        ...prev,
        form: parsed.message,
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpClick = () => {
    if (typeof onCreateAccount === "function") {
      onCreateAccount();
    } else if (typeof onOpenChangePassword === "function") {
      onOpenChangePassword();
    } else if (typeof onOpenForgotPassword === "function") {
      onOpenForgotPassword();
    }
  };

  const featureHighlights = [
    {
      title: "AI-Powered Prediction",
      desc: "Accurate risk assessment using advanced deep learning models.",
      icon: (
        <svg
          className="w-5 h-5 text-[#253b8b]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
    },
    {
      title: "Explainable Results",
      desc: "Understand the key factors behind every prediction.",
      icon: (
        <svg
          className="w-5 h-5 text-[#253b8b]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
        </svg>
      ),
    },
    {
      title: "Designed for Healthcare Professionals",
      desc: "Supports doctors with reliable and transparent insights.",
      icon: (
        <svg
          className="w-5 h-5 text-[#253b8b]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
    },
  ];

  const isAmberGate = gateAlert?.tone === "amber";

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#f5f9ff] via-[#e8f0fc] to-[#d6e5fa] text-slate-800 flex flex-col">
      {/* Soft Curved Blue Accent Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-[620px] h-[620px] rounded-full bg-[#253b8b]/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-[520px] h-[520px] rounded-full bg-[#253b8b]/[0.07]"
      />

      {/* Top Brand Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 pt-5 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (typeof onBackToHome === "function") onBackToHome();
          }}
          className="flex items-center gap-3 text-left cursor-pointer group"
        >
          <svg
            className="w-7 h-7 text-[#253b8b] shrink-0"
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
              fill="#3b82f6"
            />
          </svg>

          <span className="text-2xl font-extrabold text-[#253b8b] tracking-tight">
            XAID
          </span>
          <span className="h-6 w-px bg-[#bfd2f0]" />
          <span className="text-[11px] leading-tight text-slate-600 hidden sm:inline">
            Explainable AI for
            <br />
            Transparent AIDS Diagnosis
          </span>
        </button>

        {typeof onBackToHome === "function" && (
          <button
            type="button"
            onClick={onBackToHome}
            className="text-xs font-semibold text-[#253b8b] hover:underline cursor-pointer"
          >
            ← Back to Home
          </button>
        )}
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-6 lg:px-12 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Welcome & Feature Cards */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="lg:col-span-7 space-y-5"
        >
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#111c44] leading-tight">
              Welcome to
            </h1>
            <div className="text-4xl sm:text-5xl font-extrabold text-[#253b8b] tracking-tight mt-0.5">
              XAID
            </div>
            <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-lg leading-relaxed">
              A Clinical Decision Support System for transparent and explainable
              AIDS diagnosis.
            </p>
          </div>

          <div className="space-y-3 max-w-lg pt-1">
            {featureHighlights.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1 + idx * 0.08 }}
                className="flex items-start gap-3.5 rounded-2xl bg-white/90 backdrop-blur border border-[#c5d7f2] p-3.5 shadow-2xs"
              >
                <div className="w-10 h-10 rounded-xl bg-[#e8f0fc] border border-[#c5d7f2] flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#111c44]">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right Column: Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-5 flex justify-center lg:justify-end"
        >
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#c5d7f2] shadow-xl shadow-[#253b8b]/10 p-7 sm:p-8">
            {/* Avatar + Title ("Login") */}
            <div className="text-center mb-6">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#e8f0fc] border border-[#c5d7f2] flex items-center justify-center text-[#253b8b] mb-3">
                <svg
                  className="w-7 h-7"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-[#111c44]">Login</h2>
              <p className="text-xs text-slate-500 mt-1">
                Access your account to continue
              </p>
            </div>

            {gateAlert ? (
              <div
                role="alert"
                className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs ${
                  isAmberGate
                    ? "bg-amber-50 border-amber-300 text-amber-900"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <div className="font-bold">{gateAlert.title}</div>
                <div className="mt-0.5 font-medium">{gateAlert.message}</div>
              </div>
            ) : (
              errors.form && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {errors.form}
                </div>
              )
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Username */}
              <div>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#253b8b]/70">
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    maxLength={USERNAME_MAX}
                    autoComplete="username"
                    aria-label="Username"
                    aria-invalid={Boolean(errors.username)}
                    placeholder="Username"
                    value={username}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUsername(val);
                      if (errors.username || errors.form || gateAlert) {
                        setGateAlert(null);
                        setErrors((prev) => ({
                          ...prev,
                          username: "",
                          form: "",
                        }));
                      }
                    }}
                    onBlur={() => handleFieldBlur("username", username)}
                    className={`w-full rounded-xl border bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#253b8b]/15 ${
                      errors.username
                        ? "border-red-400 focus:border-red-500"
                        : "border-[#c5d7f2] focus:border-[#253b8b]"
                    }`}
                  />
                </div>
                {errors.username && (
                  <span className="mt-1 block text-xs font-medium text-red-600">
                    {errors.username}
                  </span>
                )}
              </div>

              {/* Password with Lock + Eye Toggle */}
              <div>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#253b8b]/70">
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>

                  <input
                    type={showPassword ? "text" : "password"}
                    maxLength={PASSWORD_MAX}
                    autoComplete="current-password"
                    aria-label="Password"
                    aria-invalid={Boolean(errors.password)}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPassword(val);
                      if (errors.password || errors.form || gateAlert) {
                        setGateAlert(null);
                        setErrors((prev) => ({
                          ...prev,
                          password: "",
                          form: "",
                        }));
                      }
                    }}
                    onBlur={() => handleFieldBlur("password", password)}
                    className={`w-full rounded-xl border bg-white pl-10 pr-10 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#253b8b]/15 ${
                      errors.password
                        ? "border-red-400 focus:border-red-500"
                        : "border-[#c5d7f2] focus:border-[#253b8b]"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-[#253b8b] cursor-pointer"
                  >
                    {showPassword ? (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                {errors.password && (
                  <span className="mt-1 block text-xs font-medium text-red-600">
                    {errors.password}
                  </span>
                )}

                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof onOpenForgotPassword === "function") {
                        onOpenForgotPassword();
                      }
                    }}
                    className="text-xs font-semibold text-[#253b8b] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>

              {/* Primary Login Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                className="w-full rounded-xl bg-gradient-to-r from-[#253b8b] to-[#3250b8] hover:from-[#1c2d6b] hover:to-[#253b8b] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 text-sm shadow-md shadow-[#253b8b]/20 inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>{isSubmitting ? "Logging in..." : "Login"}</span>
                {!isSubmitting && <span aria-hidden="true">→</span>}
              </motion.button>
            </form>

            {/* Bottom Sign Up Prompt */}
            <div className="mt-5 text-center text-xs text-slate-500">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={handleSignUpClick}
                className="font-bold text-[#253b8b] hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}