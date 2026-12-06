"use client";

import { useEffect, useState } from "react";
import styles from "@/public/css/art-vault-bd.module.css";
import { getLenis } from "@/libs/smoothScroll";

const SHOW_AFTER_VIEWPORTS = 1.5; // aparece depois de rolar 1,5 altura de tela

export default function BtnBackToStart() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * SHOW_AFTER_VIEWPORTS);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

 const goToTop = () => {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.2 });
    return;
  }
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
};

  return (
    <button
      type="button"
      className={`${styles.btnBackStart} ${visible ? styles.btnBackStartVisible : ""}`}
      onClick={goToTop}
      aria-label="Back to top"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#212b46" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12 7-7 7 7" /><path d="M12 19V5" />
      </svg>
    </button>
  );
}