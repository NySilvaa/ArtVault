"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

import { leotaroFree } from "@/libs/fonts";
import styles from "@/public/css/bg-style.module.css";
import { ROUTES } from "@/libs/route";
import { useMenuConfig } from "./MenuConfig";
import { useContemplationMode } from "./ContemplationMode";
import { useBoxInfo } from "./BoxInfo";
import { AttentionTooltip } from "./AttentionTooltip";

// O runtime e a cena do Spline só são baixados no navegador, sem travar o carregamento inicial
const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => <div className={styles.splineFallback} aria-hidden="true" />,
});

// Ideal: exporte a cena do Spline e hospede em /public/scenes (evita depender de um serviço externo)
const SPLINE_SCENE = "https://prod.spline.design/MmMvgXlWGNhOu7RV/scene.splinecode";

const SECTIONS = [
  {
    id: "1",
    styleKey: "descriptionImg_first",
    title: "The Composition",
    body: "A fascinating detail in this piece is the striking contrast of emotions. While the handmaidens on the shore are left in a state of dramatic panic, Europa is guided gracefully across the sea by a small Cupid, who leads the mighty bull with nothing but a delicate floral garland.",
  },
  {
    id: "2",
    styleKey: "descriptionImg_second",
    title: "The Symbolism of the Garland and Cupid",
    body: "In this masterpiece, the small Cupid leading the massive bull with a delicate floral garland is a powerful symbol. It visually represents how love and desire have the strength to tame even the fiercest and most powerful of gods, guiding them effortlessly.",
  },
] as const;

export default function Background() {
  const { isOpen, ref, toggle, close } = useMenuConfig();
  const { activeSection, showSection, hideSection } = useBoxInfo();
  const { isActive, toggleContemplation } = useContemplationMode();

  const toggleRef = useRef<HTMLButtonElement>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const wasOpen = useRef(false);

  // Fechou o menu (Esc ou clique num item) e o foco se perdeu: volta para o botão do menu
  useEffect(() => {
    if (wasOpen.current && !isOpen && (!document.activeElement || document.activeElement === document.body)) {
      toggleRef.current?.focus();
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  // Ao abrir uma caixa de texto, leva o foco até ela (leitores de tela passam a lê-la)
  useEffect(() => {
    if (activeSection) sectionRefs.current[activeSection]?.focus();
  }, [activeSection]);

  const openSection = (id: string) => {
    showSection(id);
    close();
  };

  const startContemplation = () => {
    close();
    toggleContemplation();
  };

  const closeSection = () => {
    hideSection();
    toggleRef.current?.focus();
  };

  return (
    <main className={styles.homeBg} data-cursor="on-dark">
      <h1 className="sr-only">Art Vault - an interactive digital art gallery</h1>

      {isActive && (
        <div className={styles.closeCM}>
          <button
            type="button"
            autoFocus
            aria-label="Leave contemplation mode"
            className={styles.btnCloseContemplationMode}
            onClick={toggleContemplation}
          >
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" />
            </svg>
            <span className={styles.tooltipCloseContemplationMode}>Leave contemplation mode</span>
          </button>
        </div>
      )}

      <Spline scene={SPLINE_SCENE} aria-hidden="true" />

      <section className="container">
        <nav
          aria-label="Main navigation"
          inert={isActive}
          className={`${styles.navigation} ${isActive ? "contemplation-active" : ""}`}
          style={{ opacity: isActive ? 0 : 1, transition: "0.6s", zIndex: isActive ? -1 : 6 }}
        >
          <Link href={ROUTES.home} className={`logo ${styles.logoHome}`} aria-label="Art Vault - home">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
              <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
              <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
            </svg>
          </Link>

          <div className={styles.btnInteractive}>
            <ul className={styles.itemsMenu_btnInteractive}>
              <li><Link href={ROUTES.painters}>Painters</Link></li>
              <li><Link href={ROUTES.paintings}>Paintings</Link></li>
              <li><Link href={ROUTES.aboutUs}>About Us</Link></li>
            </ul>
          </div>

          <div className="menuContainer" ref={ref}>
            <button
              ref={toggleRef}
              type="button"
              className={`${styles.hamburger} ${isOpen ? styles.open : ""} hamburguer`}
              onClick={toggle}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="home-menu"
            >
              <svg aria-hidden="true" viewBox="0 0 32 32">
                <path
                  className={`${styles.line} line ${styles.line_top_bottom} line_top_bottom`}
                  style={{ stroke: isOpen ? "#f00" : "#fff" }}
                  d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
                ></path>
                <path className={`${styles.line} line`} d="M7 16 27 16" style={{ stroke: isOpen ? "#f00" : "#fff" }}></path>
              </svg>
            </button>

            <aside
              id="home-menu"
              inert={!isOpen}
              className={`${styles.menu} menu`}
              style={{
                transform: isOpen ? "translateX(var(--menu-offset, 200px))" : "translateX(100%)",
                opacity: isOpen ? 1 : 0,
                pointerEvents: isOpen ? "auto" : "none",
              }}
            >
              <ul className={leotaroFree.className}>
                <li><button type="button" data-index="1" onClick={() => openSection("1")}>The Composition</button></li>
                <li><button type="button" data-index="2" onClick={() => openSection("2")}>Symbolism</button></li>
                <li><button type="button" data-index="3" onClick={startContemplation}>Contemplation Mode</button></li>
                <li><Link href={ROUTES.story} data-index="4" onClick={close}>Story</Link></li>
              </ul>

              <Link href={ROUTES.login} className="loginAcessBtn bgGold txtBlue txtCenter" aria-label="Log in">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
              </Link>
            </aside>
          </div>
        </nav>

        <Link
          href={ROUTES.landing}
          inert={isActive}
          className={`${styles.btnVisit} ${leotaroFree.className} ${isActive ? "contemplation-active" : ""}`}
          style={{ opacity: isActive ? 0 : 1, transition: "0.6s" }}
        >
          Visit
        </Link>

        <AttentionTooltip styles={styles} />
      </section>

      {SECTIONS.map((section) => {
        const visible = activeSection === section.id && !isActive;

        return (
          <section
            key={section.id}
            ref={(el) => {
              sectionRefs.current[section.id] = el;
            }}
            tabIndex={-1}
            role="region"
            aria-label={section.title}
            inert={!visible}
            className={`${styles[section.styleKey]} ${section.styleKey}`}
            style={{
              width: visible ? "auto" : "0",
              opacity: visible ? 1 : 0,
              overflow: "hidden",
              transition: "opacity .4s ease",
            }}
          >
            <div className={styles.notification}>
              <div className={styles.notiglow}></div>
              <div className={styles.notiborderglow}></div>
              <button type="button" className={styles.notiClose} onClick={closeSection} aria-label="Close">×</button>
              <div className={styles.notititle}>{section.title}</div>
              <div className={styles.notibody}>{section.body}</div>
            </div>
          </section>
        );
      })}
    </main>
  );
}