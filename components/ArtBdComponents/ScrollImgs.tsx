"use client";

import { useRef } from "react";
import Image from "next/image";

import { useScrollImgConfig } from "./ScrollImgConfig";
import { leotaroFree } from "@/libs/fonts";
import styles from "@/public/css/art-vault-bd.module.css";

const PAINTINGS = {
  wine: { title: "The Glass of Wine", src: "/images/paintings/the-glass-of-wine.jpg" },
  interrupted: { title: "Girl Interrupted in her Music", src: "/images/paintings/girl-interrupted-at-her-music.jpg" },
  maid: { title: "Mistress and Maid", src: "/images/paintings/mistress-and-maid.jpg" },
  guitar: { title: "The Guitar Player", src: "/images/paintings/the-guitar-player.jpg" },
  diana: { title: "Diana and her Companions", src: "/images/paintings/diana-and-her-companions.jpg" },
  geographer: { title: "The Geographer", src: "/images/paintings/the-geographer.jpg" },
  glass: { title: "The Girl with a Wine Glass", src: "/images/paintings/the-girl-with-a-wine-glass.jpg" },
  officer: { title: "Officer and Laughing Girl", src: "/images/paintings/officer-and-laughing-girl.jpg" },
  lacemaker: { title: "The Lacemaker", src: "/images/paintings/the-lacemaker.jpg" },
  delft: { title: "View of Delft", src: "/images/paintings/view-of-delft.jpg" },
  pearl: { title: "Girl with a Pearl Earring", src: "/images/paintings/girl-with-a-pearl-earring.jpg" },
  milkmaid: { title: "The Milkmaid", src: "/images/paintings/the-milkmaid.png" },
  astronomer: { title: "The Astronomer", src: "/images/paintings/the-astronomer.jpg" },
  lesson: { title: "The Music Lesson", src: "/images/paintings/the-music-lesson.jpg" },
  painting: { title: "The Art of Painting", src: "/images/paintings/the-art-of-painting.jpg" },
} as const;

type PaintingKey = keyof typeof PAINTINGS;

const COLUMNS: PaintingKey[][] = [
  ["wine", "interrupted", "maid", "guitar", "diana", "geographer", "glass", "officer", "lacemaker", "delft"],
  ["pearl", "milkmaid", "astronomer", "lesson", "painting", "wine", "interrupted", "maid", "guitar", "diana"],
  ["diana", "geographer", "glass", "officer", "lacemaker", "milkmaid", "astronomer", "lesson", "painting", "wine"],
];

export default function ScrollImgs() {
  const containerRef = useRef<HTMLDivElement>(null);

  useScrollImgConfig(containerRef);

  const seen = new Set<PaintingKey>();

  return (
    <section
      className={`${styles.colScroll} ${leotaroFree.className}`}
      ref={containerRef}
      style={{ overflow: "hidden" }}
    >
      {COLUMNS.map((column, columnIndex) => (
        <div key={columnIndex} className={`${styles.colScroll__box} colScroll__box`}>
          <div className={`${styles.colScroll__list} colScroll__list`}>
            {column.map((key, itemIndex) => {
              const painting = PAINTINGS[key];
              const isRepeat = seen.has(key);
              seen.add(key);

              return (
                // repetições existem só pelo efeito visual: leitores de tela ignoram
                <figure key={`${key}-${itemIndex}`} className={styles.colScroll__item} aria-hidden={isRepeat || undefined}>
                  <Image
                    width={600}
                    height={700}
                    sizes="(max-width: 480px) 60vw, (max-width: 768px) 40vw, 25vw"
                    className={styles.colScroll__img}
                    src={painting.src}
                    alt="" /* a legenda já descreve a obra */
                  />
                  <figcaption className={styles.colScroll__title}>{painting.title}</figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}