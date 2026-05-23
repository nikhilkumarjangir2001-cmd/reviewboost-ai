"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors cursor-pointer overflow-hidden"
      aria-label="Toggle theme"
    >
      <div className="relative h-5 w-5">
        <span
          className={`absolute inset-0 flex items-center justify-center transform transition-transform duration-500 ease-out ${
            theme === "dark" ? "rotate-90 scale-0" : "rotate-0 scale-100"
          }`}
        >
          <Sun className="h-5 w-5 text-amber-500" />
        </span>
        <span
          className={`absolute inset-0 flex items-center justify-center transform transition-transform duration-500 ease-out ${
            theme === "dark" ? "rotate-0 scale-100" : "-rotate-90 scale-0"
          }`}
        >
          <Moon className="h-5 w-5 text-indigo-400" />
        </span>
      </div>
    </button>
  );
};
export default ThemeToggle;
