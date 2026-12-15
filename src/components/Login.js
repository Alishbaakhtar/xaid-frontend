import React, { useState } from "react";

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("Doctor");
  const [errors, setErrors] = useState({});

  const validCredentialRegex = /^[a-zA-Z0-9]+$/;

  const validate = () => {
    const newErrors = {};

    if (!username.trim()) {
      newErrors.username = "Please fill this field";
    } else if (!validCredentialRegex.test(username)) {
      newErrors.username = "Special character and space not allowed";
    }

    if (!password.trim()) {
      newErrors.password = "Please fill this field";
    } else if (!validCredentialRegex.test(password)) {
      newErrors.password = "Special character and space not allowed";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      if (typeof onLoginSuccess === "function") {
        onLoginSuccess({ username, role });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#c9dcf9] via-[#e3eefa] to-[#f4f8fe] p-5">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#c5d7f2] shadow-lg shadow-[#253b8b]/10 p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold text-[#253b8b] tracking-wide">
            XAID
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Explainable AI for Transparent AIDS Diagnosis
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              User Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-[#c5d7f2] bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#253b8b] focus:outline-none"
            >
              <option value="Doctor">Doctor / Specialist</option>
              <option value="Patient">Patient</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Username / Credential ID
            </label>
            <input
              type="text"
              placeholder="e.g. DrAlishba01"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg border border-[#c5d7f2] bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#253b8b] focus:outline-none"
            />
            {errors.username && (
              <span className="mt-1 block text-xs font-medium text-red-600">
                {errors.username}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Alphanumeric only"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#c5d7f2] bg-white px-3 py-2.5 pr-10 text-sm text-slate-800 focus:border-[#253b8b] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-[#253b8b] cursor-pointer"
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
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
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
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
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#253b8b] hover:bg-[#1c2d6b] text-white font-semibold py-2.5 text-sm transition cursor-pointer"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}