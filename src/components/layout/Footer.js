import React from "react";

export default function Footer({ variant = "welcome" }) {
  if (variant === "app") {
    return (
      <footer className="mt-6 rounded-lg bg-[#eef4fd] border-l-4 border-[#253b8b] px-4 py-3 text-xs text-[#253b8b]">
        <strong>Decision Support Notice:</strong> XAID assists healthcare
        professionals with risk analysis and explainability; it does not
        replace professional medical diagnosis.
      </footer>
    );
  }

  return (
    <footer className="bg-white border-t border-[#dbe6f7] px-6 lg:px-12 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] tracking-wider text-slate-500">
        <div className="flex items-center gap-2.5 font-semibold text-[#253b8b]">
          <span className="inline-block w-4 h-0.5 bg-[#253b8b]" />
          <span>AI + MEDICAL EXPERTISE + BETTER HEALTHCARE</span>
        </div>
        <div className="font-medium text-slate-400">
          XAID &nbsp;|&nbsp; v1.0
        </div>
      </div>
    </footer>
  );
}