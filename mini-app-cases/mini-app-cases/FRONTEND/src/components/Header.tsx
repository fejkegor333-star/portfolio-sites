"use client";

import { Gift, Moon, Sun } from "lucide-react";

interface HeaderProps {
  user: string;
  theme: "light" | "dark";
  onThemeToggle: () => void;
}

export function Header({ user, theme, onThemeToggle }: HeaderProps) {
  return (
    <div className="space-y-4">
      {/* Top bar: Logo + Theme Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="p-3 rounded-2xl shadow-lg"
            style={{
              background:
                theme === "light"
                  ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                  : "linear-gradient(135deg, #1a0a4e 0%, #2d1b69 100%)",
            }}
          >
            <Gift className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1
              className="text-3xl font-black tracking-tight transition-colors"
              style={{ color: "var(--text)" }}
            >
              MergeVerse
            </h1>
          </div>
        </div>
      </div>
    </div>
  );
}
