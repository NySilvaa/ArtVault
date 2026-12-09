import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";

import styles from "@/public/css/painters.module.css";
import { leotaroFree, satoshiLight } from "@/libs/fonts";
import Footer from "@/components/ArtBdComponents/Footer";
import { getPublicPainters, getArtworksAll } from "@/app/actions/followingArtist";

export const metadata: Metadata = {
  title: "Art Vault - Art Gallery | Painters",
  description: "Those Who Brought the Beauty of Life to the Screens",
};

export default async function PaintersPage() {
  const { data: painters, error } = await getPublicPainters();

  const { data } = await getArtworksAll();

  console.log(data)

  return (
    <section className={styles.pageWp} data-cursor="on-dark">
      <main className={`${styles.painters} w100 bgBlue`}>
        <Link href="/" className={`btnBackPage d_inlineBlock p_absolute txtCenter ${styles.btnBackPage}`} aria-label="Back to start">
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 19-7-7 7-7" /><path d="M19 12H5" />
          </svg>
        </Link>

        <header className={styles.paintersNav}>
          <div className={`${styles.container} d_flex mAuto`}>
            <h1 className={`${styles.paintersTittle} ${leotaroFree.className} txtGold`}>Our Painters</h1>
            <p className={`${styles.paintersDescriptionTittle} ${satoshiLight.className} txtWhite`}>
              Meet the artists behind the collection and explore the works they have shared with us.
            </p>
          </div>
        </header>

        <section className={styles.paintersSection}>
          <div className={`${styles.container} mAuto`}>
            {error ? (
              <p role="alert" className="txtWhiteSecondary">
                We couldn&apos;t load the painters right now. Please try again in a few minutes.
              </p>
            ) : painters.length === 0 ? (
              <p className="txtWhiteSecondary">No painters to show yet.</p>
            ) : (
              <ul className={`${styles.painters_wp} w100`}>
                {painters.map((painter: { id: string; stage_name: string; cover_photo: string; artworks: number }) => (
                  <li key={painter.id} className={styles.painters_box}>
                    <figure>
                      {painter.cover_photo ? (
                        <Image
                          src={painter.cover_photo}
                          width={320}
                          height={340}
                          sizes="(max-width: 768px) 100vw, 320px"
                          alt={painter.stage_name}
                          unoptimized={painter.cover_photo.startsWith("data:")}
                        />
                      ) : (
                        <div className={styles.noPhoto} role="img" aria-label={painter.stage_name} />
                      )}
                    </figure>

                    <h3 className={`${styles.paintersName} ${leotaroFree.className}`}>
                      <Link href={`/painters/${painter.id}`} className="txtGold">
                        {painter.stage_name}
                      </Link>
                    </h3>

                    <span className={`${styles.paintersDescription} ${satoshiLight.className} txtWhiteSecondary`}>
                      Painted {painter.artworks} {painter.artworks === 1 ? "artwork" : "artworks"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </section>
  );
}