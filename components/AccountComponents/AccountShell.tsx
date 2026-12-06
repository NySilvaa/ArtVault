"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useAnimation, AnimatePresence } from "motion/react";

import Verticalnav from "@/components/AccountComponents/VerticalNav";
import LettersInitial from "@/components/AccountComponents/LettersInitial";
import { leotaroFree } from "@/libs/fonts";
import styles from "@/public/css/account.module.css";

const TITLES: Record<string, string> = {
  "/account/artistsfollowed": "Artists",
  "/account/aboutme": "About Me",
  "/account/userconfiguration": "User Config.",
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const title = TITLES[pathname.replace(/\/+$/, "").toLowerCase()] ?? "Premium";

  const [introDone, setIntroDone] = useState(false);
  const skippedRef = useRef(false);
  const textControls = useAnimation();
  const imageControls = useAnimation();

  const skipIntro = () => {
    skippedRef.current = true;
    setIntroDone(true);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIntroDone(true);
      return;
    }

    let cancelled = false;
    const stopped = () => cancelled || skippedRef.current;

    (async () => {
      try {
        await textControls.start("visible");
        if (stopped()) return;
        await wait(200);
        if (stopped()) return;
        await imageControls.start("visible");
        if (stopped()) return;
        await wait(1500);
        if (stopped()) return;
        await Promise.all([textControls.start("exit"), imageControls.start("exit")]);
      } catch (error) {
        console.error("Erro na sequência de entrada:", error);
      } finally {
        if (!stopped()) setIntroDone(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [textControls, imageControls]);

  return (
    <AnimatePresence mode="wait">
      {!introDone ? (
        <motion.section key="intro" exit={{ opacity: 0 }} onClick={skipIntro}>
          <button
            type="button"
            onClick={skipIntro}
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:text-[#212b46]"
          >
            Skip intro
          </button>
          <LettersInitial textControls={textControls} imageControls={imageControls} />
        </motion.section>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <main className={styles.dashboardMain}>
            <section className={styles.dashboard_wp}>
              <div className={`${styles.dashboard_top} ${leotaroFree.className}`}>
                <h1>{title}</h1>
              </div>
              {children}
            </section>

            <Verticalnav />
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  );
}