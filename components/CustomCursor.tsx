// components/CustomCursor.tsx
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Só ativa em dispositivos com mouse
    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!hasMouse.matches) return;

    const dot = dotRef.current!;
    const outline = outlineRef.current!;
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    root.classList.add("custom-cursor");

    gsap.set([dot, outline], { xPercent: -50, yPercent: -50, opacity: 0 });

    const dotX = gsap.quickSetter(dot, "x", "px");
    const dotY = gsap.quickSetter(dot, "y", "px");
    const config = { duration: reduceMotion ? 0 : 0.5, ease: "power2.out" };
    const outlineX = gsap.quickTo(outline, "x", config);
    const outlineY = gsap.quickTo(outline, "y", config);

    let lastX = 0;
    let lastY = 0;
    let revealed = false;
    let frame = 0;

    // A cor depende do elemento que está sob o mouse
    const updateTheme = () => {
      frame = 0;
      const el = document.elementFromPoint(lastX, lastY);
      root.dataset.cursor = el?.closest('[data-cursor="on-dark"]') ? "on-dark" : "on-light";
    };
    const scheduleTheme = () => {
      if (!frame) frame = requestAnimationFrame(updateTheme);
    };

    const onMove = (e: MouseEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;

      if (!revealed) {
        revealed = true;
        // Primeiro movimento: posiciona sem animar e só então mostra
        dotX(lastX);
        dotY(lastY);
        gsap.set(outline, { x: lastX, y: lastY });
        gsap.to([dot, outline], { opacity: 1, duration: 0.2 });
      }

      dotX(lastX);
      dotY(lastY);
      outlineX(lastX);
      outlineY(lastY);
      scheduleTheme();
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("scroll", scheduleTheme, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", scheduleTheme);
      if (frame) cancelAnimationFrame(frame);
      root.classList.remove("custom-cursor");
      delete root.dataset.cursor;
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursorDot" aria-hidden="true" />
      <div ref={outlineRef} className="cursorOutline" aria-hidden="true" />
    </>
  );
}