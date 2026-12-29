import React from "react";

export default function WorkspaceHeader({
  title,
  subtitle,
  canGoBack = false,
  onBack,
  rightSlot = null,
}) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 bg-white/90 backdrop-blur border-b border-slate-200/80">
      <div className="flex items-center gap-3 min-w-0">
        {canGoBack && typeof onBack === "function" && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#20347c] bg-slate-100 hover:bg-blue-50 border border-slate-200 transition cursor-pointer shrink-0"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            <span>Back</span>
          </button>
        )}

        <div className="min-w-0">
          <h1 className="text-lg font-bold text-slate-900 truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-slate-500 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
    </header>
  );
}