"use client";

import { useEffect, useState, useCallback } from "react";

export function useContemplationMode() {
  const [isActive, setIsActive] = useState(false);

  const toggleContemplation = useCallback(() => setIsActive((prev) => !prev), []);
  const close = useCallback(() => setIsActive(false), []);

  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.body.classList.add("contemplation-active");
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("contemplation-active");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isActive, close]);

  return { isActive, toggleContemplation, close };
}