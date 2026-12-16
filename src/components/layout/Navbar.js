import React from "react";
import { motion } from "framer-motion";

export default function Navbar({ activePage = "welcome", onNavigatePage }) {
  const goTo = (page) => {
    if (typeof onNavigatePage === "function") {
      onNavigatePage(page);
    }
  };

  const navItems = [
    { id: "welcome", label: "Home" },
    { id: "about", label: "About" },
  ];

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="bg-white border-b border-[#dbe6f7] px-6 lg:px-12 py-4"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => goTo("welcome")}
          className="flex items-center gap-3.5 text-left cursor-pointer"
        >
          <svg
            className="w-8 h-8 text-[#253b8b] shrink-0"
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
              fill="#4a69bd"
            />
          </svg>

          <span className="text-2xl font-extrabold tracking-wide text-[#253b8b]">
            XAID
          </span>

          <span className="hidden sm:inline-block h-7 w-px bg-[#cbd8ee]" />

          <span className="hidden sm:inline text-xs text-slate-500 leading-snug">
            Explainable AI for
            <br />
            Transparent AIDS Diagnosis
          </span>
        </motion.button>

        <nav className="flex items-center gap-6 sm:gap-8 text-sm">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => goTo(item.id)}
                className={`relative pb-1 transition cursor-pointer ${
                  isActive
                    ? "font-semibold text-[#253b8b]"
                    : "text-slate-600 hover:text-[#253b8b]"
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#253b8b] rounded-full"
                  />
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>
    </motion.header>
  );
}