"use client";

// IMPORTAÇÕES DO NEXT
import Script from "next/script";
import Link from "next/link";
import { Suspense } from "react";

// FONTS
import { leotaroFree } from "@/app/layout";

// ESTILO CSS
import styles from "@/public/css/bg-style.module.css"

import { useMenuConfig } from "./MenuConfig";
import { ContemplationMode } from "./ContemplationMode";
import { useBoxInfo } from "./BoxInfo";
import Spline from "@splinetool/react-spline";

export default function Background() {
  const {isOpen, ref, toggle} = useMenuConfig();
  const { activeSection, showSection,} = useBoxInfo();

  const { isActive, toggleContemplation} = ContemplationMode()

  return (<>
    <main className={styles.homeBg}>
          <div className={styles.closeCM}   
          style={{
            display: !isActive ? "none" : "block"
          }}>
          <button 
          className={`${styles.btnCloseContemplationMode}`}
          onClick={()=>{
              toggleContemplation();
            }}
          ><svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle-x-icon lucide-circle-x"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
            <span className={styles.tooltipCloseContemplationMode}>Leaving From Contemplation Mode</span>
          </button>
          </div>

      <Suspense fallback={"Carregando..."}>
            <Spline scene="https://prod.spline.design/MmMvgXlWGNhOu7RV/scene.splinecode"  />
      </Suspense>

        <section className="container">
          <nav className={`${styles.navigation} ${isActive ? "contemplation-active" : ""}`} style={{
            opacity: isActive ? "0" : "1",
            transition: "0.6s",
            zIndex: isActive ? "-1" : "6",
          }}>
            <Link href={"/"} className={`logo ${styles.logoHome}`}><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D4AF37"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-palette-icon lucide-palette">
            <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/>
            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>
            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/></svg></Link>

          <div className={styles.btnInteractive}>
                <ul  className={styles.itemsMenu_btnInteractive}>
                  <li><Link href={"/painters"}>Painters</Link></li>
                  <li><Link href={"/paintings"}>Paintings</Link></li>
                  <li><Link href={"/aboutUs"}>About Us</Link></li>
                </ul>
          </div>

            <div className="menuContainer" ref={ref}>
               <label
                  className={`${styles.hamburger} ${
                    isOpen ? styles.open : ""
                  } hamburguer`}
                  onClick={toggle}
                >
                  <svg viewBox="0 0 32 32" >
                  <path className={`${styles.line} line ${styles.line_top_bottom} line_top_bottom`} style={{stroke: isOpen ? "#f00" : "#fff"}} d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"></path>
                  <path className={`${styles.line} line`} d="M7 16 27 16" style={{stroke: isOpen ? "#f00" : "#fff"}}></path>
                </svg>
              </label>

               <aside
                  className={`${styles.menu} menu`}
                  aria-hidden={!isOpen}
                  style={{
                    transform: isOpen
                      ? "translateX(var(--menu-offset, 200px))"
                      : "translateX(100%)",
                    opacity: isOpen ? 1 : 0,
                    pointerEvents: isOpen ? "auto" : "none",
                  }}
                >
                  <ul className={leotaroFree.className}>
                    <li>
                      <Link href={"#"} data-index="1" onClick={(e) => {
                          e.preventDefault();
                          showSection("1");
                          toggle();
                        }}>
                      The Composition</Link>
                    </li>
                    <li>
                      <Link href={"#"} data-index="2" onClick={(e) => {
                          e.preventDefault();
                          showSection("2");
                          toggle();
                        }}>Symbolism</Link>
                    </li>
                    <li>
                      <Link href={"#"} data-index="3" onClick={()=>{toggle(); toggleContemplation()}}>Contemplation Mode</Link>
                    </li>
                    <li>
                      <Link href={"/Story"} data-index="4" onClick={toggle}>Story</Link>
                    </li>
                  </ul>

                  <Link href={"/login"} className={`loginAcessBtn bgGold txtWhite txtCenter`}><svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" 
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" 
                    strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-user-icon lucide-user">
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></Link>
              </aside>
            </div>{/* menuContainer */}
          </nav>

          <Link href={"/artVault_bd"} className={`${styles.btnVisit} ${leotaroFree.className}  ${isActive ? "contemplation-active" : ""}`} style={{
            opacity: isActive ? "0" : "1",
            transition: "0.6s"
          }}>Visit</Link>
        </section>{/* fim da seção container */}

        <section className={`${styles.descriptionImg_first} descriptionImg_first`} style={{
              width: (activeSection === "1" && !isActive) ? "auto" : "0",
              opacity: activeSection === "1" ? 1 : 0,
              overflow: "hidden",
              transition: "opacity .4s ease",
            }}>
          <div className={styles.notification}>
              <div className={styles.notiglow}></div>
            <div className={styles.notiborderglow}></div>
            <div className={styles.notititle}>The Composition</div>
            <div className={styles.notibody}>A fascinating detail in this piece is the striking contrast of emotions. While the handmaidens on the shore are left in a state of dramatic panic, Europa is guided gracefully across the sea by a small Cupid, who leads the mighty bull with nothing but a delicate floral garland.</div>
          </div>
        </section>{/* description-img-first */}

        <section className={`${styles.descriptionImg_second} descriptionImg_second`} style={{
              width: (activeSection === "2" && !isActive) ? "auto" : "0",
              opacity: activeSection === "2" ? 1 : 0,
              overflow: "hidden",
              transition: "opacity .4s ease",
            }}>
          <div className={styles.notification}>
            <div className={styles.notiglow}></div>
            <div className={styles.notiborderglow}></div>
            <div className={styles.notititle}>The Symbolism of the Garland and Cupid</div>
            <div className={styles.notibody}>In this masterpiece, the small Cupid leading the massive bull with a delicate floral garland is a powerful symbol. It visually represents how love and desire have the strength to tame even the fiercest and most powerful of gods, guiding them effortlessly.</div>
          </div>
        </section>{/* description-img-second */}
    </main>

    <Script src="/js/interaction.home.js"></Script>
    </>
  );
};
