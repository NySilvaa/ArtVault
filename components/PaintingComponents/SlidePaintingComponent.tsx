"use client";

import { useCallback, useState, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

import { leotaroFree, satoshiLight } from "@/libs/fonts";
import styles from "@/public/css/painting.module.css";
import ArtSearchModal from "./ModalSearchComponent";
import { getArtistWithArtworksAction } from "@/app/actions/artworkSearch";
import type { ArtistWithArtworks } from "@/app/actions/types/artists"

const formatarTituloObra = (tituloString: string) => {
    const conectivos = [
        "of", "in", "on", "at", "by", "with", "from", "to", "for", 
        "about", "under", "over", "between", "the", "a", "an", "and", "or",
        "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas", "com", "por", "para"
    ];
    
    const palavras = tituloString ? tituloString.trim().split(/\s+/) : [];
    
    // 1 palavra ou títulos com quantidade par (2, 4, 6 palavras...) são divididos perfeitamente ao meio
    if (palavras.length <= 2 || palavras.length % 2 === 0) {
        const meio = Math.ceil(palavras.length / 2);
        return {
            leftTittle: palavras.slice(0, meio).join(" "),
            topTittle: null,
            rightTittle: palavras.slice(meio).join(" ")
        };
    }

    // Para quantidade ímpar de palavras (3, 5...), mantemos a lógica do conectivo no topo
    let indiceConectivo = -1;
    for (let i = 1; i < palavras.length - 1; i++) {
        if (conectivos.includes(palavras[i].toLowerCase())) {
            indiceConectivo = i;
            break;
        }
    }

    if (indiceConectivo !== -1) {
        return {
            leftTittle: palavras.slice(0, indiceConectivo).join(" "),
            topTittle: palavras[indiceConectivo],
            rightTittle: palavras.slice(indiceConectivo + 1).join(" ")
        };
    }

    // Caso ímpar sem conectivo encontrado, divide o meio de forma padrão
    const meio = Math.ceil(palavras.length / 2);
    return {
        leftTittle: palavras.slice(0, meio).join(" "),
        topTittle: null,
        rightTittle: palavras.slice(meio).join(" ")
    };
};

const MAX_VISIBLE_OFFSET = 3; // só renderiza os cards próximos do ativo
const MAX_DOTS = 12;

const middleIndex = (artist: ArtistWithArtworks | null) =>
  artist ? Math.max(0, Math.floor((artist.artworks.length - 1) / 2)) : 0;

function PaletteIcon() {
  return (
    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
    </svg>
  );
}

function TitlePart({ id, className, children }: { id: string; className: string; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={id}
        initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
        transition={{ duration: 0.3 }}
        className={`flex flex-col items-center ${className}`}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export default function SlidePaintingComponent({ initialArtist }: { initialArtist: ArtistWithArtworks | null }) {
  const reduceMotion = useReducedMotion();
  const [artist, setArtist] = useState(initialArtist);
  const [activeIndex, setActiveIndex] = useState(() => middleIndex(initialArtist));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingArtist, setIsLoadingArtist] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const artworks = artist?.artworks ?? [];
  const count = artworks.length;
  const current = artworks[activeIndex];
  const { leftTittle, topTittle, rightTittle } = formatarTituloObra(current?.title ?? "");

  const closeModal = useCallback(() => setIsModalOpen(false), []);

  const handleSelectArtist = useCallback(async (artistId: string) => {
    setIsLoadingArtist(true);
    setLoadError(null);
    try {
      const selected = await getArtistWithArtworksAction(artistId);
      if (!selected) {
        setLoadError("We couldn't load this artist. Please try again.");
        return;
      }
      setArtist(selected);
      setActiveIndex(middleIndex(selected));
    } catch {
      setLoadError("We couldn't load this artist. Please try again.");
    } finally {
      setIsLoadingArtist(false);
    }
  }, []);

  const handlePrev = () => setActiveIndex((prev) => (prev > 0 ? prev - 1 : count - 1));
  const handleNext = () => setActiveIndex((prev) => (prev < count - 1 ? prev + 1 : 0));

  const spring = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 240, damping: 24 };

  return (
    <section className={`${styles.slideComponent} light-section`} aria-busy={isLoadingArtist}>
      <div className={`${styles.container} container`}>
        <div className={styles.infoAutorTop}>
          {artist?.cover_photo && (
            <Image
              src={artist.cover_photo}
              width={100}
              height={100}
              alt=""
              className={styles.autorPicture}
              unoptimized={artist.cover_photo.startsWith("data:")}
            />
          )}
          <p className={`${styles.autorName} ${satoshiLight.className}`}>
            {artist?.stage_name ?? "No artist selected"}
          </p>
        </div>

        <div className={`${styles.slidePaintingWp} relative w-full min-h-[750px] flex flex-col items-center justify-center py-12 text-white select-none`}>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {current ? (
            <>
              <TitlePart id={`${current.id}-1`} className={styles.nameTittle1}>
                <h3 className={`${styles.titleArtWork} tracking-tight txtGold ${leotaroFree.className}`}>{leftTittle}</h3>
              </TitlePart>

              {topTittle && (
                <TitlePart id={`${current.id}-2`} className={styles.nameTittle2}>
                  <h3 className={`${styles.titleArtWork} text-xs uppercase tracking-widest opacity-75 font-normal txtGold ${leotaroFree.className}`}>{topTittle}</h3>
                </TitlePart>
              )}

              <TitlePart id={`${current.id}-3`} className={styles.nameTittle3}>
                <h3 className={`${styles.titleArtWork} font-bold tracking-tight txtGold ${leotaroFree.className}`}>{rightTittle}</h3>
              </TitlePart>
            </>
          ) : (
            <p className={`${satoshiLight.className} txtBlue z-10`}>
              {artist ? "This artist hasn't shared any artworks yet." : "Pick an artist to explore their works."}
            </p>
          )}

          <div className={styles.divisor} aria-hidden="true" />

          {loadError && <p role="alert" className="txtWhiteSecondary z-10 mb-4">{loadError}</p>}
          <p className="sr-only" aria-live="polite">
            {current && artist ? `${current.title} by ${artist.stage_name}, ${activeIndex + 1} of ${count}` : ""}
          </p>

          <div className={styles.changeArtWorker}>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={isLoadingArtist}
              className={`cursor-pointer py-3 rounded-xl border-[1px] border-slate-500 text-white font-medium group ${styles.btnChangeArtworker}`}
            >
              <div className={`relative overflow-hidden ${styles.elementsButton}`}>
                <p className="group-hover:-translate-y-7 duration-[1.125s] ease-[cubic-bezier(0.19,1,0.22,1)] flex items-center gap-2">
                  <PaletteIcon /> {isLoadingArtist ? "Loading..." : "Switch artist"}
                </p>
                <p aria-hidden="true" className="absolute top-7 left-0 group-hover:top-0 duration-[1.125s] ease-[cubic-bezier(0.19,1,0.22,1)] flex items-center gap-2">
                  <PaletteIcon /> {isLoadingArtist ? "Loading..." : "Switch artist"}
                </p>
              </div>
            </button>
          </div>

          {count > 0 && (
            <>
              <div className={`${styles.slideBox} relative w-full max-w-4xl flex items-center justify-center [perspective:1000px]`}>
                {artworks.map((item, index) => {
                  const offset = index - activeIndex;
                  if (Math.abs(offset) > MAX_VISIBLE_OFFSET) return null;

                  const isActive = offset === 0;
                  const scale = isActive ? 1 : 0.82;
                  const blur = reduceMotion ? 0 : Math.abs(offset) * 2.5;
                  const opacity = Math.abs(offset) > 2 ? 0 : 1 - Math.abs(offset) * 0.25;

                  return (
                    <motion.button
                      type="button"
                      key={item.id}
                      onClick={() => setActiveIndex(index)}
                      aria-label={isActive ? `${item.title} (current)` : `Show ${item.title}`}
                      aria-current={isActive || undefined}
                      className={`${styles.slideCard} absolute cursor-pointer rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 p-0 bg-transparent`}
                      style={{ transformStyle: "preserve-3d" }}
                      animate={{
                        x: offset * 140,
                        z: Math.abs(offset) * -180,
                        rotateY: offset * -25,
                        scale,
                        opacity,
                        filter: `blur(${blur}px)`,
                      }}
                      transition={spring}
                      whileHover={reduceMotion ? undefined : isActive ? { scale: 1.03 } : { scale: scale + 0.04 }}
                    >
                      <Image src={item.image} width={700} height={900} sizes="(max-width: 480px) 78vw, 350px" alt=""className="w-full h-full object-cover pointer-events-none"/>
                      <div
                        className={`absolute inset-0 transition-opacity duration-300 ${
                          isActive ? "bg-gradient-to-t from-black/60 via-transparent to-transparent" : "bg-black/40"
                        }`}
                      />
                    </motion.button>
                  );
                })}
              </div>

              <div className={`${styles.btnSlide} flex items-center gap-6 mt-10 z-10`}>
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={count < 2}
                  className="p-3 rounded-full bgGold text-[#212b46] shadow-lg transition hover:brightness-110 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-default"
                  aria-label="Previous artwork"
                >
                  <ChevronLeft size={20} />
                </button>

                {count <= MAX_DOTS ? (
                  <div className="flex items-center px-2 py-2 rounded-full shadow-lg">
                    {artworks.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Go to artwork ${idx + 1}: ${item.title}`}
                        aria-current={activeIndex === idx || undefined}
                        className="group flex h-6 w-6 items-center justify-center p-0 cursor-pointer"
                      >
                        <span className={`block h-2 rounded-full transition-all duration-300 ${activeIndex === idx ? "w-6 bg-[#d4af37]" : "w-2 bg-neutral-500 group-hover:bg-neutral-300"}`} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm txtWhiteSecondary" aria-hidden="true">{activeIndex + 1} / {count}</span>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={count < 2}
                  className="p-3 rounded-full bgGold text-[#212b46] shadow-lg transition hover:brightness-110 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-default"
                  aria-label="Next artwork"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <ArtSearchModal isOpen={isModalOpen} onClose={closeModal} onSelectArtist={handleSelectArtist} />
    </section>
  );
}