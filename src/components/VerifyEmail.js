import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyEmail({
  email: initialEmail = "",
  onVerifyEmail,
  onResendCode,
  onVerified,
  onBackToLogin,
  onBackToHome,
}) {
  const [email, setEmail] = useState(initialEmail || "");
  const [digits, setDigits] = useState(() => Array(CODE_LENGTH).fill(""));
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const code = digits.join("");

  const focusBox = (index) => {
    const el = inputRefs.current[index];
    if (el) el.focus();
  };

  const handleDigitChange = (index, rawValue) => {
    const cleaned = rawValue.replace(/\D/g, "");
    setStatus({ type: "", message: "" });

    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, CODE_LENGTH).split("");
      setDigits(() => {
        const next = Array(CODE_LENGTH).fill("");
        chars.forEach((ch, idx) => {
          next[idx] = ch;
        });
        return next;
      });
      focusBox(Math.min(chars.length, CODE_LENGTH - 1));
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });

    if (index < CODE_LENGTH - 1) {
      focusBox(index + 1);
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      focusBox(index - 1);
    } else if (e.key === "ArrowLeft" && index > 0) {
      focusBox(index - 1);
    } else if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      focusBox(index + 1);
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    const chars = pasted.slice(0, CODE_LENGTH).split("");
    setDigits(() => {
      const next = Array(CODE_LENGTH).fill("");
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      return next;
    });
    focusBox(Math.min(chars.length, CODE_LENGTH - 1));
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (isVerifying) return;

    const cleanEmail = email.trim().toLowerCase();
    setStatus({ type: "", message: "" });

    if (!cleanEmail) {
      setStatus({ type: "error", message: "Please enter your email address." });
      return;
    }
    if (code.length !== CODE_LENGTH) {
      setStatus({
        type: "error",
        message: "Please enter all 6 digits of your verification code.",
      });
      focusBox(Math.max(0, digits.findIndex((d) => !d)));
      return;
    }

    setIsVerifying(true);
    try {
      if (typeof onVerifyEmail === "function") {
        await onVerifyEmail({ email: cleanEmail, code });
      } else {
        const res = await fetch(`${API_BASE_URL}/api/auth/verify-email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, code }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Verification failed.");
        }
      }

      setStatus({
        type: "success",
        message: "Email verified! Redirecting you to login...",
      });

      setTimeout(() => {
        if (typeof onVerified === "function") {
          onVerified(cleanEmail);
        }
      }, 800);
    } catch (err) {
      setStatus({
        type: "error",
        message: err?.message || "Invalid or expired verification code.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (isResending || cooldown > 0) return;

    const cleanEmail = email.trim().toLowerCase();
    setStatus({ type: "", message: "" });

    if (!cleanEmail) {
      setStatus({
        type: "error",
        message: "Enter your email address first to resend a code.",
      });
      return;
    }

    setIsResending(true);
    try {
      if (typeof onResendCode === "function") {
        await onResendCode({ email: cleanEmail });
      } else {
        const res = await fetch(
          `${API_BASE_URL}/api/auth/resend-verification`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: cleanEmail }),
          }
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Could not resend verification code.");
        }
      }

      setDigits(Array(CODE_LENGTH).fill(""));
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setStatus({
        type: "success",
        message: "A fresh 6-digit verification code has been sent to your inbox.",
      });
      focusBox(0);
    } catch (err) {
      setStatus({
        type: "error",
        message: err?.message || "Network error while resending code.",
      });
    } finally {
      setIsResending(false);
    }
  };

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

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full max-w-md bg-white rounded-3xl border border-[#c5d7f2] shadow-xl shadow-[#253b8b]/10 p-7 sm:p-8"
        >
          <div className="text-center mb-6">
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
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>
            <h1 className="text-2xl font-extrabold text-[#111c44]">
              Verify Your Email
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
              Enter the 6-digit verification code sent to your inbox to activate
              your doctor account.
            </p>
          </div>

          {status.message && (
            <div
              role={status.type === "error" ? "alert" : "status"}
              className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                status.type === "error"
                  ? "bg-red-50 border-red-300 text-red-700"
                  : "bg-emerald-50 border-emerald-300 text-emerald-700"
              }`}
            >
              {status.message}
            </div>
          )}

          <form onSubmit={handleVerify} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="verify-email-input"
                className="block text-xs font-bold text-[#111c44] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="verify-email-input"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setStatus({ type: "", message: "" });
                }}
                placeholder="doctor@hospital.org"
                required
                className="w-full rounded-xl border border-[#c5d7f2] bg-[#f8fbff] px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:border-[#253b8b] focus:ring-[#253b8b]/15"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[#111c44]">
                  Verification Code
                </span>
                <span className="text-[11px] text-slate-400">
                  Paste or type 6 digits
                </span>
              </div>

              <div
                onPaste={handlePaste}
                className="grid grid-cols-6 gap-2"
              >
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`Verification digit ${idx + 1}`}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                    className="h-12 w-full rounded-xl border border-[#c5d7f2] bg-[#f8fbff] text-center text-lg font-extrabold text-[#111c44] focus:bg-white focus:outline-none focus:ring-2 focus:border-[#253b8b] focus:ring-[#253b8b]/20 transition"
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full rounded-xl bg-[#253b8b] hover:bg-[#1c2e6e] disabled:opacity-60 text-white font-semibold py-3 text-sm transition cursor-pointer shadow-sm"
            >
              {isVerifying ? "Verifying..." : "Verify Email"}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={onBackToLogin}
                className="font-semibold text-slate-600 hover:text-[#253b8b] cursor-pointer"
              >
                ← Back to Login
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={isResending || cooldown > 0}
                className="font-bold text-[#253b8b] hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
              >
                {isResending
                  ? "Sending..."
                  : cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : "Resend Code"}
              </button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
}