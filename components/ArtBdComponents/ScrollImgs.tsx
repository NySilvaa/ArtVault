"use client";

import { useMemo, useRef } from "react";
import Image from "next/image";

import { useScrollImgConfig } from "./ScrollImgConfig";
import { leotaroFree } from "@/libs/fonts";
import styles from "@/public/css/art-vault-bd.module.css";

export interface ArtworkItem {
  id: string;
  title: string;
  image: string;
}

interface ScrollImgsProps {
  artworks: ArtworkItem[];
  repeatCount?: number;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function ScrollImgs({
  artworks,
  repeatCount = 3,
}: ScrollImgsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useScrollImgConfig(containerRef);

  const shuffledArtworks = useMemo(() => {
    if (!artworks || artworks.length === 0) return [];
    return shuffleArray(artworks);
  }, [artworks]);

  if (shuffledArtworks.length === 0) {
    return null;
  }

  const columns = Array.from({ length: Math.max(1, repeatCount) }, (_, i) => i);

  return (
    <section
      className={`${styles.colScroll} ${leotaroFree.className}`}
      ref={containerRef}
      style={{ overflow: "hidden" }}
    >
      {columns.map((colIndex) => {
        const isRepeat = colIndex > 0;

        return (
          <div
            key={`col-${colIndex}`}
            className={`${styles.colScroll__box} colScroll__box`}
          >
            <div className={`${styles.colScroll__list} colScroll__list`}>
              {shuffledArtworks.map((painting, itemIndex) => (
                <figure
                  key={`${painting.id}-${colIndex}-${itemIndex}`}
                  className={styles.colScroll__item}
                  aria-hidden={isRepeat || undefined}
                >
                  <Image
                    width={600}
                    height={700}
                    sizes="(max-width: 480px) 60vw, (max-width: 768px) 40vw, 25vw"
                    className={styles.colScroll__img}
                    src={painting.image}
                    alt={isRepeat ? "" : `${painting.title}`}
                  />
                  <figcaption className={styles.colScroll__title}>
                    <span>{painting.title}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}