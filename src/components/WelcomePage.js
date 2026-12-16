import React from "react";
import { motion } from "framer-motion";
import { Navbar, Footer } from "./layout";

export default function WelcomePage({ onGetStarted, onNavigatePage }) {
  const goTo = (page) => {
    if (typeof onNavigatePage === "function") {
      onNavigatePage(page);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 overflow-x-hidden">
      <Navbar activePage="welcome" onNavigatePage={onNavigatePage} />

      <main className="relative flex-1 flex items-center bg-gradient-to-br from-[#f4f8fe] via-[#eef4fd] to-[#dbe8fb]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_25%,rgba(37,59,139,0.12),transparent_55%)]"
        />

        <div className="relative max-w-7xl w-full mx-auto px-6 lg:px-12 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Side with motion.div */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e3edfc] border border-[#c5d7f2] text-xs font-semibold text-[#253b8b]">
              <span>AI-Powered • Explainable • Trusted</span>
            </div>

            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#111c44] leading-tight">
                Welcome to
              </h1>
              <div className="text-5xl sm:text-6xl font-extrabold text-[#253b8b] tracking-tight mt-0.5">
                XAID
              </div>
            </div>

            <p className="text-base sm:text-lg font-medium text-slate-700 leading-snug">
              A Clinical Decision Support System for transparent and explainable
              AIDS diagnosis.
            </p>

            <p className="text-sm text-slate-600 leading-relaxed">
              XAID helps healthcare professionals predict HIV/AIDS-related
              conditions using advanced AI, while providing clear explanations
              for every decision.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (typeof onGetStarted === "function") onGetStarted();
                }}
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#253b8b] hover:bg-[#1c2d6b] text-white font-semibold px-6 py-3 text-sm shadow-md shadow-[#253b8b]/20 transition cursor-pointer"
              >
                <span>→</span>
                <span>Get Started</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => goTo("about")}
                className="inline-flex items-center gap-2 rounded-lg bg-white hover:bg-[#eef4fd] text-[#253b8b] font-semibold px-6 py-3 text-sm border border-[#c5d7f2] shadow-2xs transition cursor-pointer"
              >
                <span>Learn More</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Right Side with motion.div */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: "easeOut" }}
            className="lg:col-span-7 relative"
          >
            <div className="relative flex flex-col sm:flex-row items-center justify-end gap-4">
              <div className="relative w-full max-w-lg rounded-2xl overflow-hidden shadow-xl border border-white/80 bg-white">
                <img
                  src="/hero-doctor.jpg"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80";
                  }}
                  alt="Healthcare specialist reviewing XAID clinical decision support"
                  className="w-full h-[380px] sm:h-[420px] object-cover object-center"
                />

                <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-64 bg-white/95 backdrop-blur rounded-xl border border-[#c5d7f2] p-3.5 shadow-lg">
                  <div className="flex items-center justify-between text-xs font-bold text-[#253b8b] mb-2">
                    <span>XAID Risk Summary</span>
                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-[11px]">
                      High • 78%
                    </span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-slate-600">
                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span>CD4 Count</span>
                        <span className="font-semibold text-[#253b8b]">88%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-blue-100 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: "88%" }}
                          transition={{ duration: 0.8, delay: 0.35 }}
                          className="h-full bg-[#253b8b] rounded-full"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span>Viral Load</span>
                        <span className="font-semibold text-[#253b8b]">72%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-blue-100 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: "72%" }}
                          transition={{ duration: 0.8, delay: 0.5 }}
                          className="h-full bg-[#3b5bdb] rounded-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Explainable AI Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: [0, -6, 0] }}
                transition={{
                  opacity: { duration: 0.5, delay: 0.25 },
                  y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
                }}
                className="sm:absolute sm:top-5 sm:right-32 z-10 w-full sm:w-64 bg-white/95 backdrop-blur rounded-2xl border border-[#c5d7f2] shadow-lg p-4"
              >
                <div className="flex items-center gap-2 text-[#253b8b] font-bold text-sm mb-2">
                  <span>Explainable AI</span>
                </div>

                <p className="text-[11px] font-medium text-slate-500 mb-2">
                  Key factors influencing the prediction:
                </p>

                <ol className="text-xs text-slate-700 space-y-1 list-decimal list-inside mb-3">
                  <li>Low CD4 count</li>
                  <li>High viral load</li>
                  <li>Persistent fever</li>
                  <li>Significant weight loss</li>
                </ol>

                <button
                  type="button"
                  onClick={() => {
                    if (typeof onGetStarted === "function") onGetStarted();
                  }}
                  className="text-xs font-semibold text-[#253b8b] hover:underline cursor-pointer"
                >
                  View detailed report →
                </button>
              </motion.div>

              {/* Right Vertical Stack */}
              <div className="flex sm:flex-col items-center gap-3 shrink-0 z-10">
                {[
                  "Better Decisions",
                  "Greater Transparency",
                  "More Trust",
                ].map((title, idx) => (
                  <motion.div
                    key={title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 + idx * 0.1 }}
                    whileHover={{ y: -2 }}
                    className="w-24 bg-white/95 rounded-xl border border-[#c5d7f2] p-3 text-center shadow-sm"
                  >
                    <div className="text-[11px] font-bold text-[#253b8b] leading-tight">
                      {title}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer variant="welcome" />
    </div>
  );
}