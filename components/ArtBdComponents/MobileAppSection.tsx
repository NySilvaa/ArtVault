import type { ImageProps } from "next/image";
import { leotaroFree, satoshiLight } from "@/libs/fonts";
import styles from "@/public/css/art-vault-bd.module.css";
import Image from "next/image";

const STORE_LINKS = {
  google: "", // URL da Play Store, quando existir
  apple: "",  // URL da App Store, quando existir
};

interface StoreButtonProps {
  href?: string;
  storeClass: string;
  icon: ImageProps["src"];
  caption: string;
  name: string;
}

function StoreButton({ href, storeClass, icon, caption, name }: StoreButtonProps) {
  const inner = (
    <>
      <span className={styles.icon} aria-hidden="true"><Image src={icon} width={30} height={30} alt="Logo" /></span>
      <span className={`${styles.buttonText} ${storeClass}`}>
        <span>{href ? caption : "Coming soon on"}</span>
        <span>{name}</span>
      </span>
    </>
  );

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={styles.button_maChildren}>{inner}</a>
  ) : (
    <span className={`${styles.button_maChildren} ${styles.disabledStore}`} aria-disabled="true">{inner}</span>
  );
}

export default function MobileAppSection() {
  const appAvailable = Boolean(STORE_LINKS.google || STORE_LINKS.apple);

  return (
    <div className={`${styles.card_signUp_section} ${styles.mobileAppSection}`}>
      <div className={styles.contentSection}>
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
        </svg>

        <h3 className={leotaroFree.className}>
          {appAvailable ? "Download Our Mobile App" : "Our Mobile App Is Coming Soon"}
        </h3>
        <p className={`${styles.para} ${satoshiLight.className}`}>
          {appAvailable
            ? "Get the Art Vault app for iOS & Android and keep up with everything in the art world."
            : "We're building the Art Vault app for iOS & Android. Stay tuned!"}
        </p>

        <div className={styles.buttons_mobileAppSection}>
          <StoreButton
            href={STORE_LINKS.google}
            storeClass={styles.google}
            caption="Get it on"
            name="Google Play"
            icon={`/images/logo_play_store.png`}
          />
          <StoreButton
            href={STORE_LINKS.apple}
            storeClass={styles.apple}
            caption="Download from"
            name="App Store"
            icon={`/images/logo_apple_store.png`}
          />
        </div>
      </div>
    </div>
  );
}