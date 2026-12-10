"use client";

import { useEffect, useRef, useState } from "react";

export function AttentionTooltip({ styles }: { styles: { btnAttention?: string } }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={styles?.btnAttention}>
      <div ref={containerRef} className="tooltip-container">
        <div className="relative">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label="Site notice and contact information"
            onClick={() => setIsOpen((prev) => !prev)}
            className="group relative z-10 cursor-pointer p-1 focus:outline-none"
          >
            <svg
              className={`fill-white text-white duration-500 group-hover:scale-110 ${
                isOpen ? "rotate-[360deg] scale-110" : "group-hover:rotate-[360deg]"
              }`}
              height="30"
              width="30"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 22c-5.518 0-10-4.482-10-10s4.482-10 10-10 10 4.482 10 10-4.482 10-10 10zm-1-16h2v6h-2zm0 8h2v2h-2z"
              ></path>
            </svg>
          </button>

          <div
            role="tooltip"
            className={`absolute left-1/2 z-20 w-60 max-w-[85vw] -translate-x-1/2 rounded p-3 text-sm text-white transition-all duration-300 before:absolute before:-bottom-2 before:left-1/2 before:size-4 before:-translate-x-1/2 before:rotate-45 before:bg-white/30 ${
              isOpen
                ? "pointer-events-auto bottom-[3.3rem] opacity-100"
                : "pointer-events-none bottom-[2.6rem] opacity-0"
            }`}
            style={{ background: "rgb(255 255 255 / 0.3)", backdropFilter: "blur(6px)", color: "#313a54"}}
          >
            <p className="text-center">
              Built strictly for study and experimentation, this site is non-commercial and is not intended to harm or misrepresent any artist or piece of work. We invite you to enjoy it with care. To request the removal of any content, please send an email to: nycolassilva2003@gmail.com
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}