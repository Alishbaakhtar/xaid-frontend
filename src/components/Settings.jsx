import React, { useState } from "react";

const ALPHANUMERIC_REGEX = /^[a-zA-Z0-9]+$/;
const PASSWORD_MIN = 6;
const PASSWORD_MAX = 32;

function EyeToggleIcon({ visible }) {
  if (visible) {
    return (
      <svg
        className="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.5" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }

  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function Settings({ user, onChangePassword }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = (
    fieldName,
    rawValue,
    nextNewPassword = newPassword,
    nextCurrentPassword = currentPassword
  ) => {
    const trimmed = typeof rawValue === "string" ? rawValue.trim() : "";

    if (fieldName === "currentPassword") {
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
      if (
        nextCurrentPassword.trim() &&
        trimmed === nextCurrentPassword.trim()
      ) {
        return "New password must be different from current password";
      }
      return "";
    }

    if (fieldName === "confirmNewPassword") {
      if (!trimmed) return "Please fill this field";
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (nextNewPassword.trim() && trimmed !== nextNewPassword.trim()) {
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
    const msg = validateField(fieldName, value);
    setErrors((prev) => {
      if (!msg) {
        const updated = { ...prev };
        delete updated[fieldName];
        return updated;
      }
      return { ...prev, [fieldName]: msg };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSuccessMessage("");
    const nextErrors = {};
    const fields = [
      ["currentPassword", currentPassword],
      ["newPassword", newPassword],
      ["confirmNewPassword", confirmNewPassword],
    ];

    fields.forEach(([key, val]) => {
      const msg = validateField(key, val);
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
        username: user?.username,
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
      };

      if (typeof onChangePassword === "function") {
        await onChangePassword(payload);
      }

      setSuccessMessage("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setErrors({
        form: err?.message || "Could not change password right now.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl bg-white rounded-2xl border border-[#c5d7f2] shadow-sm p-6 sm:p-7">
      <div className="mb-5 pb-4 border-b border-slate-100">
        <h3 className="text-lg font-bold text-[#111c44]">Change Password</h3>
        <p className="text-xs text-slate-500 mt-1">
          Update the password for{" "}
          <span className="font-semibold text-slate-700">
            {user?.username || "your account"}
          </span>{" "}
          ({PASSWORD_MIN}–{PASSWORD_MAX} alphanumeric characters)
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

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Current Password
          </label>
          <div className="relative">
            <input
              type={showCurrentPassword ? "text" : "password"}
              maxLength={PASSWORD_MAX}
              autoComplete="current-password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                clearFieldError("currentPassword");
              }}
              onBlur={() =>
                handleFieldBlur("currentPassword", currentPassword)
              }
              className={`w-full rounded-xl border bg-white px-3.5 pr-11 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.currentPassword
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                  : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword((prev) => !prev)}
              aria-label={
                showCurrentPassword
                  ? "Hide current password"
                  : "Show current password"
              }
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-[#253b8b] cursor-pointer"
            >
              <EyeToggleIcon visible={showCurrentPassword} />
            </button>
          </div>
          {errors.currentPassword && (
            <span className="mt-1 block text-xs font-semibold text-red-600">
              {errors.currentPassword}
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            New Password
          </label>
          <div className="relative">
            <input
              type={showNewPassword ? "text" : "password"}
              maxLength={PASSWORD_MAX}
              autoComplete="new-password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => {
                const nextVal = e.target.value;
                setNewPassword(nextVal);
                clearFieldError("newPassword");
                if (confirmNewPassword.trim()) {
                  const matchMsg = validateField(
                    "confirmNewPassword",
                    confirmNewPassword,
                    nextVal,
                    currentPassword
                  );
                  setErrors((prev) => ({
                    ...prev,
                    confirmNewPassword: matchMsg,
                  }));
                }
              }}
              onBlur={() => handleFieldBlur("newPassword", newPassword)}
              className={`w-full rounded-xl border bg-white px-3.5 pr-11 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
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
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-[#253b8b] cursor-pointer"
            >
              <EyeToggleIcon visible={showNewPassword} />
            </button>
          </div>
          {errors.newPassword && (
            <span className="mt-1 block text-xs font-semibold text-red-600">
              {errors.newPassword}
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Confirm New Password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              maxLength={PASSWORD_MAX}
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={confirmNewPassword}
              onChange={(e) => {
                const nextConfirm = e.target.value;
                setConfirmNewPassword(nextConfirm);
                clearFieldError("confirmNewPassword");
                if (newPassword.trim() || nextConfirm.trim()) {
                  const matchMsg = validateField(
                    "confirmNewPassword",
                    nextConfirm,
                    newPassword,
                    currentPassword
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
              className={`w-full rounded-xl border bg-white px-3.5 pr-11 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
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
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-[#253b8b] cursor-pointer"
            >
              <EyeToggleIcon visible={showConfirmPassword} />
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
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#253b8b] to-[#3250b8] hover:from-[#1c2d6b] hover:to-[#253b8b] disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-[#253b8b]/20 transition cursor-pointer"
        >
          {isSubmitting ? "Updating Password..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}