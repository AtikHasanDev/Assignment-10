"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeSlider() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button type="button" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="flex h-11 shrink-0 cursor-pointer items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <span className="sr-only dark:hidden">Switch to dark mode</span>
      <span className="sr-only hidden dark:block">Switch to light mode</span>
      <span aria-hidden className="flex h-9 w-16 items-center rounded-full border border-[#ccd4c9] bg-[#eaf0e7] px-1 motion-safe:transition-colors sm:h-10 sm:w-[74px] dark:border-[#516e55] dark:bg-[#364d3c]">
        <span className="grid size-6 place-items-center rounded-full bg-[#fafbf5] text-[#203627] shadow-sm motion-safe:transition-transform motion-safe:duration-300 sm:size-[30px] dark:translate-x-[30px] sm:dark:translate-x-[34px]">
          <Sun size={20} className="dark:hidden" />
          <Moon size={20} className="hidden dark:block" />
        </span>
      </span>
    </button>
  );
}
