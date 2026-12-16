import React, { useState } from "react";
import { motion } from "framer-motion";

const ALPHANUMERIC_REGEX = /^[a-zA-Z0-9]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const EMAIL_MAX = 254;
const PASSWORD_MIN = 6;
const PASSWORD_MAX = 32;

export default function ForgotPassword({
  onRequestResetCode,
  onResetPassword,
  onBackToLogin,
  onBackToHome,
}) {
  const [step, setStep] = useState("request"); // "request" | "reset"
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = (
    fieldName,
    rawValue,
    currentNewPassword = newPassword
  ) => {
    const valueStr = typeof rawValue === "string" ? rawValue : "";
    const trimmed = valueStr.trim();

    if (fieldName === "email") {
      if (!trimmed) return "Please fill this field";
      if (/\s/.test(trimmed)) return "Spaces are not allowed";
      if (trimmed.length > EMAIL_MAX || !EMAIL_REGEX.test(trimmed)) {
        return "Please enter a valid email address";
      }
      return "";
    }

    if (fieldName === "resetCode") {
      if (!trimmed) return "Please fill this field";
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      return "";
    }

    if (fieldName === "newPassword") {
      if (!trimmed) return "Please fill this field";
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (trimmed.length < PASSWORD_MIN || trimmed.length > PASSWORD_MAX) {
        return `Password must be ${PASSWORD_MIN}–${PASSWORD_MAX} characters`;
      }
      return "";
    }

    if (fieldName === "confirmNewPassword") {
      if (!trimmed) return "Please fill this field";
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (currentNewPassword.trim() && trimmed !== currentNewPassword.trim()) {
        return "Passwords do not match";
      }
      return "";
    }

    return "";
  };

  const passwordsMatchAndValid =
    Boolean(confirmNewPassword.trim()) &&
    ALPHANUMERIC_REGEX.test(confirmNewPassword.trim()) &&
    Boolean(newPassword.trim()) &&
    confirmNewPassword.trim() === newPassword.trim() &&
    !errors.confirmNewPassword;

  const clearFieldError = (fieldName) => {
    setSuccessMessage("");
    if (errors[fieldName] || errors.form) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: "",
        form: "",
      }));
    }
  };

  const handleFieldBlur = (fieldName, value) => {
    const message = validateField(fieldName, value, newPassword);
    setErrors((prev) => {
      if (!message) {
        const updated = { ...prev };
        delete updated[fieldName];
        return updated;
      }
      return { ...prev, [fieldName]: message };
    });
  };

  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSuccessMessage("");
    const emailError = validateField("email", email);
    if (emailError) {
      setErrors({ email: emailError });
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (typeof onRequestResetCode === "function") {
        await onRequestResetCode({ email: cleanEmail });
      }
      setEmail(cleanEmail);
      setStep("reset");
      setSuccessMessage(
        "Reset code sent to your registered email. Enter the code and your new password below."
      );
    } catch (err) {
      setErrors({
        form:
          err?.message ||
          "Could not send reset code right now. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSuccessMessage("");
    const nextErrors = {};
    const fields = [
      ["email", email],
      ["resetCode", resetCode],
      ["newPassword", newPassword],
      ["confirmNewPassword", confirmNewPassword],
    ];

    fields.forEach(([key, val]) => {
      const msg = validateField(key, val, newPassword);
      if (msg) nextErrors[key] = msg;
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const payload = {
        email: email.trim().toLowerCase(),
        resetCode: resetCode.trim(),
        newPassword: newPassword.trim(),
      };

      if (typeof onResetPassword === "function") {
        await onResetPassword(payload);
      }

      setSuccessMessage("Password reset successfully. You can now log in.");
      setResetCode("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setErrors({
        form:
          err?.message ||
          "Could not reset password right now. Check your code and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
            if (typeof onBackToHome === "function") {
              onBackToHome();
            } else if (typeof onBackToLogin === "function") {
              onBackToLogin();
            }
          }}
          className="flex items-center gap-3 text-left cursor-pointer"
        >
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

        {typeof onBackToLogin === "function" && (
          <button
            type="button"
            onClick={onBackToLogin}
            className="text-xs font-semibold text-[#253b8b] hover:underline cursor-pointer"
          >
            ← Back to Login
          </button>
        )}
      </header>

      {/* Centered Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full max-w-md bg-white rounded-3xl border border-[#c5d7f2] shadow-xl shadow-[#253b8b]/10 p-7 sm:p-8"
        >
          <div className="text-center mb-5">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#e8f0fc] border border-[#c5d7f2] flex items-center justify-center text-[#253b8b] mb-3">
              <svg
                className="w-7 h-7"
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
            </div>
            <h1 className="text-2xl font-extrabold text-[#111c44]">
              Forgot Password
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {step === "request"
                ? "Enter your registered email to receive a reset code"
                : "Enter the code sent to your email and set a new password"}
            </p>
          </div>

          {errors.form && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-red-50 border border-red-300 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              {errors.form}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-4 rounded-xl bg-emerald-50 border border-emerald-300 px-3.5 py-2.5 text-xs font-semibold text-emerald-700"
            >
              {successMessage}
            </div>
          )}

          {step === "request" ? (
            <form onSubmit={handleRequestCode} noValidate className="space-y-4">
              <div>
                <input
                  type="email"
                  maxLength={EMAIL_MAX}
                  autoComplete="email"
                  aria-label="Registered Email"
                  aria-invalid={Boolean(errors.email)}
                  placeholder="Registered Email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  onBlur={() => handleFieldBlur("email", email)}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                      : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                  }`}
                />
                {errors.email && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.email}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-[#253b8b] to-[#3250b8] hover:from-[#1c2d6b] hover:to-[#253b8b] disabled:opacity-60 text-white font-semibold py-2.5 text-sm shadow-md shadow-[#253b8b]/20 transition cursor-pointer"
              >
                {isSubmitting ? "Sending Code..." : "Send Reset Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} noValidate className="space-y-3.5">
              <div>
                <input
                  type="email"
                  maxLength={EMAIL_MAX}
                  autoComplete="email"
                  aria-label="Registered Email"
                  placeholder="Registered Email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  onBlur={() => handleFieldBlur("email", email)}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                      : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                  }`}
                />
                {errors.email && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.email}
                  </span>
                )}
              </div>

              <div>
                <input
                  type="text"
                  maxLength={20}
                  aria-label="Reset Code"
                  placeholder="Reset Code"
                  value={resetCode}
                  onChange={(e) => {
                    setResetCode(e.target.value);
                    clearFieldError("resetCode");
                  }}
                  onBlur={() => handleFieldBlur("resetCode", resetCode)}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.resetCode
                      ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                      : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                  }`}
                />
                {errors.resetCode && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.resetCode}
                  </span>
                )}
              </div>

              <div>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    maxLength={PASSWORD_MAX}
                    autoComplete="new-password"
                    aria-label="New Password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setNewPassword(nextVal);
                      clearFieldError("newPassword");
                      if (confirmNewPassword.trim()) {
                        const matchMsg = validateField(
                          "confirmNewPassword",
                          confirmNewPassword,
                          nextVal
                        );
                        setErrors((prev) => ({
                          ...prev,
                          confirmNewPassword: matchMsg,
                        }));
                      }
                    }}
                    onBlur={() => handleFieldBlur("newPassword", newPassword)}
                    className={`w-full rounded-xl border bg-white px-3.5 pr-10 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.newPassword
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? "Hide new password" : "Show new password"
                    }
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-[#253b8b] cursor-pointer text-xs font-semibold"
                  >
                    {showNewPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {errors.newPassword && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.newPassword}
                  </span>
                )}
              </div>

              <div>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    maxLength={PASSWORD_MAX}
                    autoComplete="new-password"
                    aria-label="Confirm New Password"
                    placeholder="Confirm New Password"
                    value={confirmNewPassword}
                    onChange={(e) => {
                      const nextConfirm = e.target.value;
                      setConfirmNewPassword(nextConfirm);
                      clearFieldError("confirmNewPassword");
                      if (newPassword.trim() || nextConfirm.trim()) {
                        const matchMsg = validateField(
                          "confirmNewPassword",
                          nextConfirm,
                          newPassword
                        );
                        setErrors((prev) => ({
                          ...prev,
                          confirmNewPassword: matchMsg,
                        }));
                      }
                    }}
                    onBlur={() =>
                      handleFieldBlur("confirmNewPassword", confirmNewPassword)
                    }
                    className={`w-full rounded-xl border bg-white px-3.5 pr-10 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.confirmNewPassword
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : passwordsMatchAndValid
                        ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/15"
                        : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-[#253b8b] cursor-pointer text-xs font-semibold"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {errors.confirmNewPassword ? (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.confirmNewPassword}
                  </span>
                ) : (
                  passwordsMatchAndValid && (
                    <span className="mt-1 block text-xs font-semibold text-emerald-700">
                      Passwords match
                    </span>
                  )
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-[#253b8b] to-[#3250b8] hover:from-[#1c2d6b] hover:to-[#253b8b] disabled:opacity-60 text-white font-semibold py-2.5 text-sm shadow-md shadow-[#253b8b]/20 transition cursor-pointer"
              >
                {isSubmitting ? "Resetting Password..." : "Reset Password"}
              </button>
            </form>
          )}

          <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
            {step === "reset" ? (
              <button
                type="button"
                onClick={() => {
                  setStep("request");
                  setErrors({});
                  setSuccessMessage("");
                }}
                className="font-semibold text-[#253b8b] hover:underline cursor-pointer"
              >
                Resend Code
              </button>
            ) : (
              <span />
            )}

            {typeof onBackToLogin === "function" && (
              <button
                type="button"
                onClick={onBackToLogin}
                className="font-bold text-[#253b8b] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <span aria-hidden="true">←</span>
                <span>Back to Login</span>
              </button>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}