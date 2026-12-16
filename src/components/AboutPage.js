import React from "react";
import { motion } from "framer-motion";
import { Navbar, Footer } from "./layout";

export default function AboutPage({ onGetStarted, onNavigatePage }) {
  const goTo = (page) => {
    if (typeof onNavigatePage === "function") {
      onNavigatePage(page);
    }
  };

  const pillars = [
    {
      title: "Transparent Risk Support",
      desc: "Presents HIV/AIDS risk indicators alongside clear feature-level reasoning so clinicians can review how a result was reached.",
    },
    {
      title: "Structured Clinical Workflow",
      desc: "Connects validated sign-in, patient record entry with unique IDs, multi-dataset merging/EDA, and explainable previews.",
    },
    {
      title: "Clinician-First Guardrails",
      desc: "Designed strictly as a clinical decision support aid—never a standalone replacement for medical judgment or lab testing.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 overflow-x-hidden">
      <Navbar activePage="about" onNavigatePage={onNavigatePage} />

      <main className="flex-1 bg-gradient-to-br from-[#f4f8fe] via-[#eef4fd] to-[#dbe8fb] px-6 lg:px-12 py-12">
        <div className="max-w-7xl mx-auto space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#c5d7f2] text-xs font-semibold text-[#253b8b]">
                <span>About XAID</span>
                <span>•</span>
                <span>Clinical Decision Support</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111c44] leading-tight">
                About <span className="text-[#253b8b]">XAID</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                <strong>XAID (Explainable AI for Transparent AIDS Diagnosis)</strong>{" "}
                is a clinical decision support platform built to make AI-assisted
                HIV/AIDS risk evaluation clearer, more interpretable, and easier
                for healthcare professionals to scrutinize.
              </p>

              <p className="text-sm text-slate-600 leading-relaxed">
                Instead of treating predictions as opaque numbers, XAID highlights
                key contributing factors so medical staff can weigh model
                insights alongside clinical signs, history, and confirmatory
                laboratory diagnostics.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (typeof onGetStarted === "function") onGetStarted();
                  }}
                  className="rounded-lg bg-[#253b8b] hover:bg-[#1c2d6b] text-white font-semibold px-5 py-2.5 text-sm shadow-sm transition cursor-pointer"
                >
                  → Get Started
                </motion.button>

                <button
                  type="button"
                  onClick={() => goTo("welcome")}
                  className="rounded-lg bg-white hover:bg-[#eef4fd] text-[#253b8b] font-semibold px-5 py-2.5 text-sm border border-[#c5d7f2] transition cursor-pointer"
                >
                  Back to Home
                </button>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
              className="lg:col-span-5 bg-white rounded-2xl border border-[#c5d7f2] shadow-md p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#253b8b]">
                Why Explainability Matters in Care
              </h2>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 list-disc list-inside">
                <li>Shows which clinical features carry stronger weight</li>
                <li>Supports informed second-look review by doctors</li>
                <li>Keeps risk labels paired with clear text indicators</li>
                <li>Maintains clinical boundaries and support disclaimers</li>
              </ul>
              <div className="rounded-xl bg-[#eef4fd] border border-[#c5d7f2] p-3.5 text-xs text-[#253b8b]">
                <strong>Scope Note:</strong> Developed as an academic clinical
                decision support system to assist professionals—not to replace
                diagnosis.
              </div>
            </motion.div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pillars.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.15 + idx * 0.1 }}
                className="bg-white rounded-2xl border border-[#c5d7f2] p-6 shadow-2xs"
              >
                <div className="w-8 h-8 rounded-lg bg-[#eef4fd] border border-[#c5d7f2] text-[#253b8b] font-bold text-xs flex items-center justify-center mb-3">
                  0{idx + 1}
                </div>
                <h3 className="text-sm font-bold text-[#253b8b] mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      <Footer variant="welcome" />
    </div>
  );
}