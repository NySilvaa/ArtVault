import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import styles from "@/public/css/bg-style.module.css"
import "@/public/css/aboutUs.css"
import { satoshiLight } from "@/libs/fonts";
import { ROUTES } from "@/libs/route";

export const metadata: Metadata = {
  title: "Art Vault - Art Gallery | About Us",
  description: "Just Little About Our Journey",
};

const PROJECTS_URL = "https://github.com/NySilvaa";

export default function AboutUsPage(){
    return (<>
        <section className="aboutUsSection w100 h100">
          <nav aria-label="Main navigation" className={`${styles.navigation} navigationAboutUs`}>
            <Link href={ROUTES.home} className="logo" aria-label="Art Vault - home">
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/>
                <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>
                <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>
              </svg>
            </Link>

            <div className={styles.btnInteractive}>
              <ul className={styles.itemsMenu_btnInteractive}>
                <li><Link href={ROUTES.painters}>Painters</Link></li>
                <li><Link href={ROUTES.paintings}>Paintings</Link></li>
                <li><Link href={ROUTES.aboutUs} aria-current="page">About Us</Link></li>
              </ul>
            </div>

            <Link href={ROUTES.login} className="loginAcessBtn bgGold txtBlue txtCenter" aria-label="Log in">
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </Link>
          </nav>

          <div className="aboutUsWp d_flex">
            <div className="aboutUsBg">
              <Image
                src="/images/profile_img.jpg"
                alt="Nycolas, creator of Art Vault"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                style={{ objectFit: "cover", objectPosition: "center top" }}
              />
            </div>

            <div className="aboutUsDesc">
              <div className="aboutUsDescBox mAuto">
                <h1 className={`${satoshiLight.className} nameCreator txtWhite`}>I&apos;m Nycolas</h1>

                <h2 className="presentationCreator txtWhite">
                  Passionate about technology and focused on building scalable applications.
                </h2>

                <p className={`${satoshiLight.className} descriptionCreator`}>
                  {/* texto igual ao atual */}
                </p>

                <div className="otherProjects">
                  <span className={`${satoshiLight.className} descriptionProjects`}>Do You Wanna Check Out My Other Projects? Click Below</span>
                  <div></div>
                  <Link href={PROJECTS_URL} target="_blank" className="projectsLink txtBlue bgGold d_inlineBlock txtCenter">Projects</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
    </>);
}