import Image from "next/image"
import { Metadata } from "next"

import ScrollLetters from "@/components/ArtBdComponents/ScrollLetters"
import ArtVaultBg from "@/components/ArtBdComponents/ArtVaultBgLazy"
import ScrollImgs from "@/components/ArtBdComponents/ScrollImgs"
import FormSectionArtBd from "@/components/ArtBdComponents/formSectionArtBd"
import MobileAppSection from "@/components/ArtBdComponents/MobileAppSection"
import Footer from "@/components/ArtBdComponents/Footer"
import BtnBackToStart from "@/components/ArtBdComponents/BtnBackToStartComponent"
import SmoothScroll from "@/components/ArtBdComponents/ScrollSmooth"

import { leotaroFree, satoshiLight } from "@/libs/fonts"
import styles from "@/public/css/art-vault-bd.module.css"
import { getArtworksAction } from "../actions/artworks"

export const metadata: Metadata = {
  title: "Art Vault - Your Art Gallery",
  description: "Our Main Page | Check Out Our Better Services",
};

interface ArtworkItem {
  id: string;
  title: string;
  image: string;
  medium?: string;
  year?: number;
  description?: string;
  artist_id?: string;
}

export default async function ArtVault_BrandingPage() {
  const { data, error } = await getArtworksAction()

  if(error)
    console.log(`Algo falhou ${error}`)

  const artworksData = data?.items

  const artworksScrollImg: ArtworkItem[] = artworksData?.map((item) => ({
    id: item.id,
    title: item.title,
    image: item.image,
  }));

   const artworksArtVaultBg: ArtworkItem[] = artworksData?.map((item) => ({
    id: item.id,
    title: item.title,
    image: item.image,
    description: item.description,
    medium: item.medium,
    year: item.year,
    artist_id: item.artist_id,
  }));

  return (
    <>
      <section className={styles.pageWp}>
        <main className={styles.artBd}>
            <SmoothScroll />
          <h1 className="sr-only">Art Vault Gallery</h1>

          <ArtVaultBg artworksDescriptions={artworksArtVaultBg} />

          <ScrollLetters
            texts={["Art That Moves The Gaze -", "Where The Stroke Comes To Life -"]}
            velocity={100}
            className={`custom-scroll-text ${leotaroFree.className}`}
          />

          <section className={styles.insideGallery} data-cursor="on-dark">
            <div className="container">
              <p className={satoshiLight.className}>(Inside Vault Art Gallery)</p>
            </div>
          </section>

          <section className={styles.description_artVault} data-cursor="on-dark">
            <div className="container">
              <section className={`${styles.descText} ${satoshiLight.className}`}>
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>

                <p>
                  ArtVault is a modern digital art space dedicated to showcasing vibrant illustrations
                  and character art inspired by the energy of Japanese anime. Born from a deep passion
                  for drawing, it began as a personal collection of sketches and has evolved into a
                  dynamic, interactive gallery designed to bring creative visions to life.
                </p>

                <p>
                  Developed as a comprehensive digital experience, this project explores a modern
                  virtual environment built with Next.js. The focus spans across intuitive UI/UX design,
                  fluid web animations, and seamless front-end architecture, developing a cohesive visual
                  language that reflects the gallery&apos;s creative identity. The project aims to elevate
                  the presentation of digital artwork, creating an integrated user experience that
                  beautifully connects the viewer with the digital canvas.
                </p>
              </section>
            </div>
          </section>

          <section className={styles.brandShowed}>
            <Image src="/images/news.jpg" width={1100} height={700} sizes="100vw" loading="eager" alt="Art Vault on the News" />
          </section>

          <section className={styles.scrollImgs} data-cursor="on-dark">
            <ScrollImgs artworks={artworksScrollImg} />
          </section>

          <section className={`${styles.singUpPlatforms} light-section`}>
            <div className="container">
              <h2 className={leotaroFree.className}>The Whole Gallery, Just a Tap Away.</h2>

              <div className={styles.singUpPlatforms_wp}>
                <div className={styles.form}>
                  <FormSectionArtBd />
                </div>

                <div className={styles.mobileApp}>
                  <MobileAppSection />
                </div>
              </div>
            </div>
          </section>
        </main>

        <BtnBackToStart />
        <Footer />
      </section>
    </>
  );
}