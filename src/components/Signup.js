import React, { useState } from "react";
import { motion } from "framer-motion";

const ROLE_OPTIONS = ["Doctor", "Patient"];
const DEFAULT_ROLE = "Doctor";
const NAME_REGEX = /^[a-zA-Z]+$/;
const ALPHANUMERIC_REGEX = /^[a-zA-Z0-9]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]+$/;
const LICENSE_REGEX = /^[a-zA-Z0-9\-/]+$/;

const NAME_MIN = 2;
const NAME_MAX = 30;
const USERNAME_MIN = 3;
const USERNAME_MAX = 24;
const PHONE_MIN = 7;
const PHONE_MAX = 15;
const PASSWORD_MIN = 6;
const PASSWORD_MAX = 32;

const normalizeUsername = (val) =>
  typeof val === "string" ? val.trim().toLowerCase() : "";

export default function Signup({
  existingUsernames = [],
  onSignupSuccess,
  onRequireVerification,
  onBackToLogin,
  onNavigateToLogin,
  onBackToHome,
}) {
  const [role, setRole] = useState(DEFAULT_ROLE);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDoctor = role === "Doctor";

  const takenUsernameSet = new Set(
    Array.isArray(existingUsernames)
      ? existingUsernames.map((u) => normalizeUsername(u)).filter(Boolean)
      : []
  );

  const goToLogin = () => {
    if (typeof onNavigateToLogin === "function") {
      onNavigateToLogin();
    } else if (typeof onBackToLogin === "function") {
      onBackToLogin();
    }
  };

  const validateField = (
    fieldName,
    rawValue,
    currentPassword = password,
    currentConfirm = confirmPassword,
    currentRole = role
  ) => {
    const trimmed = typeof rawValue === "string" ? rawValue.trim() : "";

    if (fieldName === "role") {
      if (!ROLE_OPTIONS.includes(trimmed)) {
        return "Please select a valid role";
      }
      return "";
    }

    if (fieldName === "firstName") {
      if (!trimmed) return "Please fill this field";
      if (!NAME_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (trimmed.length < NAME_MIN || trimmed.length > NAME_MAX) {
        return `First name must be ${NAME_MIN}–${NAME_MAX} letters`;
      }
      return "";
    }

    if (fieldName === "lastName") {
      if (!trimmed) return "Please fill this field";
      if (!NAME_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (trimmed.length < NAME_MIN || trimmed.length > NAME_MAX) {
        return `Last name must be ${NAME_MIN}–${NAME_MAX} letters`;
      }
      return "";
    }

    if (fieldName === "username") {
      if (!trimmed) return "Please fill this field";
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (trimmed.length < USERNAME_MIN || trimmed.length > USERNAME_MAX) {
        return `Username must be ${USERNAME_MIN}–${USERNAME_MAX} characters`;
      }
      if (takenUsernameSet.has(normalizeUsername(trimmed))) {
        return "Username is already taken. Choose a unique username";
      }
      return "";
    }

    if (fieldName === "email") {
      if (!trimmed) return "Please fill this field";
      if (/\s/.test(trimmed) || !EMAIL_REGEX.test(trimmed)) {
        return "Please enter a valid email address";
      }
      return "";
    }

    if (fieldName === "phoneNumber") {
      if (!trimmed) return "Please fill this field";
      if (!PHONE_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (trimmed.length < PHONE_MIN || trimmed.length > PHONE_MAX) {
        return `Phone number must be ${PHONE_MIN}–${PHONE_MAX} digits`;
      }
      return "";
    }

    if (fieldName === "licenseNumber") {
      if (currentRole !== "Doctor") return "";
      if (!trimmed) return "Medical license number is required for doctors";
      if (!LICENSE_REGEX.test(trimmed) || trimmed.length < 3) {
        return "Enter a valid license number";
      }
      return "";
    }

    if (fieldName === "specialization") {
      if (currentRole !== "Doctor") return "";
      if (!trimmed) return "Specialization is required for doctors";
      return "";
    }

    if (fieldName === "password") {
      if (!trimmed) return "Please fill this field";
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (trimmed.length < PASSWORD_MIN || trimmed.length > PASSWORD_MAX) {
        return `Password must be ${PASSWORD_MIN}–${PASSWORD_MAX} characters`;
      }
      return "";
    }

    if (fieldName === "confirmPassword") {
      if (!trimmed) return "Please fill this field";
      if (!ALPHANUMERIC_REGEX.test(trimmed)) {
        return "Special character and space not allowed";
      }
      if (currentPassword.trim() && trimmed !== currentPassword.trim()) {
        return "Passwords do not match";
      }
      return "";
    }

    return "";
  };

  const passwordsMatchAndValid =
    Boolean(confirmPassword.trim()) &&
    ALPHANUMERIC_REGEX.test(confirmPassword.trim()) &&
    Boolean(password.trim()) &&
    confirmPassword.trim() === password.trim() &&
    !errors.confirmPassword;

  const validateForm = () => {
    const nextErrors = {};

    const fieldsToCheck = [
      ["role", role],
      ["firstName", firstName],
      ["lastName", lastName],
      ["username", username],
      ["email", email],
      ["phoneNumber", phoneNumber],
      ...(isDoctor
        ? [
            ["licenseNumber", licenseNumber],
            ["specialization", specialization],
          ]
        : []),
      ["password", password],
      ["confirmPassword", confirmPassword],
    ];

    fieldsToCheck.forEach(([key, val]) => {
      const msg = validateField(key, val, password, confirmPassword, role);
      if (msg) nextErrors[key] = msg;
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFieldBlur = (fieldName, value) => {
    const message = validateField(
      fieldName,
      value,
      password,
      confirmPassword,
      role
    );
    setErrors((prev) => {
      if (!message) {
        const updated = { ...prev };
        delete updated[fieldName];
        return updated;
      }
      return { ...prev, [fieldName]: message };
    });
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSuccessMessage("");
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const selectedRole = ROLE_OPTIONS.includes(role) ? role : DEFAULT_ROLE;
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: cleanEmail,
        phoneNumber: phoneNumber.trim(),
        password: password.trim(),
        role: selectedRole,
        ...(selectedRole === "Doctor"
          ? {
              licenseNumber: licenseNumber.trim().toUpperCase(),
              specialization: specialization.trim(),
            }
          : {}),
      };

      let result;
      if (typeof onSignupSuccess === "function") {
        result = await onSignupSuccess(payload);
      }

      setErrors({});
      setSuccessMessage(
        selectedRole === "Doctor"
          ? "Account created! A 6-digit verification code has been sent to your email. After verification, an admin must approve your doctor account."
          : "Account created! A 6-digit verification code has been sent to your email."
      );
      setRole(DEFAULT_ROLE);
      setFirstName("");
      setLastName("");
      setUsername("");
      setEmail("");
      setPhoneNumber("");
      setLicenseNumber("");
      setSpecialization("");
      setPassword("");
      setConfirmPassword("");

      if (typeof onRequireVerification === "function") {
        onRequireVerification(result?.email || cleanEmail);
      }
    } catch (err) {
      const message =
        err?.message || "Could not create account right now. Please try again.";
      const lower = message.toLowerCase();

      setSuccessMessage("");
      if (lower.includes("username")) {
        setErrors((prev) => ({ ...prev, username: message }));
      } else if (lower.includes("email")) {
        setErrors((prev) => ({ ...prev, email: message }));
      } else if (lower.includes("phone")) {
        setErrors((prev) => ({ ...prev, phoneNumber: message }));
      } else if (lower.includes("license")) {
        setErrors((prev) => ({ ...prev, licenseNumber: message }));
      } else if (lower.includes("special")) {
        setErrors((prev) => ({ ...prev, specialization: message }));
      } else if (lower.includes("role")) {
        setErrors((prev) => ({ ...prev, role: message }));
      } else {
        setErrors((prev) => ({ ...prev, form: message }));
      }
    } finally {
      setIsSubmitting(false);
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

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#f5f9ff] via-[#e8f0fc] to-[#d6e5fa] text-slate-800 flex flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-[620px] h-[620px] rounded-full bg-[#253b8b]/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-[520px] h-[520px] rounded-full bg-[#253b8b]/[0.07]"
      />

      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 pt-5 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (typeof onBackToHome === "function") {
              onBackToHome();
            } else {
              goToLogin();
            }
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

        {(typeof onBackToLogin === "function" ||
          typeof onNavigateToLogin === "function") && (
          <button
            type="button"
            onClick={goToLogin}
            className="text-xs font-semibold text-[#253b8b] hover:underline cursor-pointer"
          >
            ← Back to Login
          </button>
        )}
      </header>

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-6 lg:px-12 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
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

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-5 flex justify-center lg:justify-end"
        >
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#c5d7f2] shadow-xl shadow-[#253b8b]/10 p-7 sm:p-8">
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
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" y1="8" x2="19" y2="14" />
                  <line x1="22" y1="11" x2="16" y2="11" />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-[#111c44]">
                Create Account
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Register a specialist or patient account — email verification
                required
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

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              <div>
                <label
                  htmlFor="signup-role"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Account Role
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {ROLE_OPTIONS.map((option) => {
                    const active = role === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setRole(option);
                          clearFieldError("role");
                          if (option !== "Doctor") {
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.licenseNumber;
                              delete next.specialization;
                              return next;
                            });
                          }
                        }}
                        className={`rounded-xl border py-2.5 px-3 text-sm font-semibold transition cursor-pointer ${
                          active
                            ? "bg-[#253b8b] text-white border-[#253b8b] shadow-2xs"
                            : "bg-[#f5f9ff] text-slate-700 border-[#c5d7f2] hover:bg-[#eef4fd]"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                <select
                  id="signup-role"
                  aria-label="Account Role"
                  value={role}
                  onChange={(e) => {
                    const nextRole = e.target.value;
                    setRole(nextRole);
                    clearFieldError("role");
                    if (nextRole !== "Doctor") {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.licenseNumber;
                        delete next.specialization;
                        return next;
                      });
                    }
                  }}
                  className="sr-only"
                >
                  {ROLE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.role}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <input
                    type="text"
                    maxLength={NAME_MAX}
                    autoComplete="given-name"
                    aria-label="First Name"
                    aria-invalid={Boolean(errors.firstName)}
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      clearFieldError("firstName");
                    }}
                    onBlur={() => handleFieldBlur("firstName", firstName)}
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.firstName
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                    }`}
                  />
                  {errors.firstName && (
                    <span className="mt-1 block text-xs font-semibold text-red-600">
                      {errors.firstName}
                    </span>
                  )}
                </div>

                <div>
                  <input
                    type="text"
                    maxLength={NAME_MAX}
                    autoComplete="family-name"
                    aria-label="Last Name"
                    aria-invalid={Boolean(errors.lastName)}
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      clearFieldError("lastName");
                    }}
                    onBlur={() => handleFieldBlur("lastName", lastName)}
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.lastName
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                    }`}
                  />
                  {errors.lastName && (
                    <span className="mt-1 block text-xs font-semibold text-red-600">
                      {errors.lastName}
                    </span>
                  )}
                </div>
              </div>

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
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    maxLength={USERNAME_MAX}
                    autoComplete="username"
                    aria-label="Username"
                    aria-invalid={Boolean(errors.username)}
                    placeholder="Unique Username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      clearFieldError("username");
                    }}
                    onBlur={() => handleFieldBlur("username", username)}
                    className={`w-full rounded-xl border bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.username
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                    }`}
                  />
                </div>
                {errors.username && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.username}
                  </span>
                )}
              </div>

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
                    type="email"
                    autoComplete="email"
                    aria-label="Email"
                    aria-invalid={Boolean(errors.email)}
                    placeholder="Email Address (for verification code)"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError("email");
                    }}
                    onBlur={() => handleFieldBlur("email", email)}
                    className={`w-full rounded-xl border bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.email
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                    }`}
                  />
                </div>
                {errors.email && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.email}
                  </span>
                )}
              </div>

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
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={PHONE_MAX}
                    autoComplete="tel"
                    aria-label="Phone Number"
                    aria-invalid={Boolean(errors.phoneNumber)}
                    placeholder="Phone Number (e.g. 03001234567)"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      clearFieldError("phoneNumber");
                    }}
                    onBlur={() => handleFieldBlur("phoneNumber", phoneNumber)}
                    className={`w-full rounded-xl border bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.phoneNumber
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                    }`}
                  />
                </div>
                {errors.phoneNumber && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.phoneNumber}
                  </span>
                )}
              </div>

              {isDoctor && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#f5f9ff] border border-[#c5d7f2] p-3">
                  <div>
                    <input
                      type="text"
                      maxLength={40}
                      aria-label="Medical License Number"
                      aria-invalid={Boolean(errors.licenseNumber)}
                      placeholder="Medical License #"
                      value={licenseNumber}
                      onChange={(e) => {
                        setLicenseNumber(e.target.value);
                        clearFieldError("licenseNumber");
                      }}
                      onBlur={() =>
                        handleFieldBlur("licenseNumber", licenseNumber)
                      }
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.licenseNumber
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                          : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                      }`}
                    />
                    {errors.licenseNumber && (
                      <span className="mt-1 block text-xs font-semibold text-red-600">
                        {errors.licenseNumber}
                      </span>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      maxLength={80}
                      aria-label="Specialization"
                      aria-invalid={Boolean(errors.specialization)}
                      placeholder="Specialization (e.g. Infectious Disease)"
                      value={specialization}
                      onChange={(e) => {
                        setSpecialization(e.target.value);
                        clearFieldError("specialization");
                      }}
                      onBlur={() =>
                        handleFieldBlur("specialization", specialization)
                      }
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.specialization
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                          : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
                      }`}
                    />
                    {errors.specialization && (
                      <span className="mt-1 block text-xs font-semibold text-red-600">
                        {errors.specialization}
                      </span>
                    )}
                  </div>
                </div>
              )}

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
                    autoComplete="new-password"
                    aria-label="Password"
                    aria-invalid={Boolean(errors.password)}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => {
                      const nextPass = e.target.value;
                      setPassword(nextPass);
                      clearFieldError("password");
                      if (confirmPassword.trim()) {
                        const matchMsg = validateField(
                          "confirmPassword",
                          confirmPassword,
                          nextPass,
                          confirmPassword,
                          role
                        );
                        setErrors((prev) => ({
                          ...prev,
                          confirmPassword: matchMsg,
                        }));
                      }
                    }}
                    onBlur={() => handleFieldBlur("password", password)}
                    className={`w-full rounded-xl border bg-white pl-10 pr-10 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.password
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : "border-[#c5d7f2] focus:border-[#253b8b] focus:ring-[#253b8b]/15"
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
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.password}
                  </span>
                )}
              </div>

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
                    type={showConfirmPassword ? "text" : "password"}
                    maxLength={PASSWORD_MAX}
                    autoComplete="new-password"
                    aria-label="Confirm Password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => {
                      const nextConfirm = e.target.value;
                      setConfirmPassword(nextConfirm);
                      clearFieldError("confirmPassword");
                      if (password.trim() || nextConfirm.trim()) {
                        const matchMsg = validateField(
                          "confirmPassword",
                          nextConfirm,
                          password,
                          nextConfirm,
                          role
                        );
                        setErrors((prev) => ({
                          ...prev,
                          confirmPassword: matchMsg,
                        }));
                      }
                    }}
                    onBlur={() =>
                      handleFieldBlur("confirmPassword", confirmPassword)
                    }
                    className={`w-full rounded-xl border bg-white pl-10 pr-10 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.confirmPassword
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
                    {showConfirmPassword ? (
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
                {errors.confirmPassword && (
                  <span className="mt-1 block text-xs font-semibold text-red-600">
                    {errors.confirmPassword}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-[#253b8b] hover:bg-[#1c2e6e] disabled:opacity-60 text-white font-semibold py-2.5 text-sm shadow-md shadow-[#253b8b]/20 transition cursor-pointer"
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-600">
              Already have an account?{" "}
              <button
                type="button"
                onClick={goToLogin}
                className="font-bold text-[#253b8b] hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}