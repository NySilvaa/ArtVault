"use client";

import { useEffect } from "react";
import styles from "@/public/css/notFound.module.css";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={styles.notFound}>
      <div className={styles.cont_principal}>
        <div className={styles.cont_error}>
          <h1 className={styles.titleNotFound}>Oops</h1>
          <p className={styles.descNotFound}>Something went wrong on our side.</p>

          <button type="button" className={styles.linkBack} onClick={reset}>Try again</button>
        </div>

        <div className={styles.cont_aura_1} aria-hidden="true"></div>
        <div className={styles.cont_aura_2} aria-hidden="true"></div>
      </div>
    </main>
  );
}