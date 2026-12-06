import Link from "next/link";
import styles from "@/public/css/notFound.module.css";
import { ROUTES } from "@/libs/route";

export default function NotFoundComponent() {
  return (
    <main className={styles.notFound}>
      <div className={styles.cont_principal}>
        <div className={styles.cont_error}>
          <h1 className={styles.titleNotFound}>Oops</h1>
          <p className={styles.descNotFound}>The page you&apos;re looking for isn&apos;t here.</p>

          <Link href={ROUTES.home} className={styles.linkBack}>Go back home</Link>
        </div>

        <div className={styles.cont_aura_1} aria-hidden="true"></div>
        <div className={styles.cont_aura_2} aria-hidden="true"></div>
      </div>
    </main>
  );
}