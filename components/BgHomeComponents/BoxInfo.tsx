"use client";

import { useState, useCallback, useEffect } from "react";

export function useBoxInfo() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const showSection = useCallback((sectionId: string) => setActiveSection(sectionId), []);
  const hideSection = useCallback(() => setActiveSection(null), []);

  useEffect(() => {
    if (!activeSection) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveSection(null);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeSection]);

  return { activeSection, showSection, hideSection };
}