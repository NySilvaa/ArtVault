"use client";

// REACT E NEXT
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

// FRAMER MOTION
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";

// ÍCONES
import { ChevronLeft, ChevronRight } from "lucide-react";

// FONTS E ESTILOS
import { leotaroFree, satoshiLight } from "@/app/layout";
import styles from "@/public/css/story.module.css";

// ======================= CONFIGURAÇÃO DO STORY =======================

// Salve a pintura em /public/images/europa.jpg (ou troque o caminho)
const ARTWORK_SRC = "/images/the_abduction_of_europa_2010.115.1.jpg";

const ARTWORK_WIDTH = 1762;
const ARTWORK_HEIGHT = 892;

// Duração de cada capítulo (ms) e tempo máximo de "toque" (acima disso conta como segurar)
const CHAPTER_DURATION = 7000;
const HOLD_LIMIT = 220;

// No modo "fit" a pintura sobe um pouco para não ficar atrás do texto
const FIT_LIFT = 0.08;

interface Focus {
  x: number;                // posição do foco na pintura, na horizontal (0 a 100%)
  y: number;                // posição do foco na pintura, na vertical (0 a 100%)
  scale: number | "fit";    // zoom (1 = altura da pintura preenche o cartão) ou "fit" = obra inteira
}

interface Chapter {
  id: string;
  kicker: string;
  title: string;
  text: string;
  focus: Focus;
}

interface Box {
  w: number;
  h: number;
}

const CHAPTERS: Chapter[] = [
  {
    id: "scene",
    kicker: "Chapter 01 / The Scene",
    title: "A Myth Frozen in Time",
    text: "Take a moment to see the whole canvas. Calm and chaos share the same shore, and the legend of Europa unfolds in a single instant.",
    focus: { x: 50, y: 50, scale: "fit" },
  },
  {
    id: "europa",
    kicker: "Chapter 02 / Europa",
    title: "Grace in the Eye of the Storm",
    text: "Europa is guided gracefully across the sea, her pink drapery flowing with the wind, as if the whole scene moved around her.",
    focus: { x: 45, y: 20, scale: 1.5 },
  },
  {
    id: "bull",
    kicker: "Chapter 03 / The Bull",
    title: "A God in Disguise",
    text: "According to the myth, the white bull is Zeus in disguise. Look at its gentle gaze: a power that could cross any sea hides behind it.",
    focus: { x: 23, y: 45, scale: 2.2 },
  },
  {
    id: "cupid",
    kicker: "Chapter 04 / The Symbolism",
    title: "The Garland and Cupid",
    text: "A small Cupid leads the mighty bull with nothing but a delicate floral garland. It shows how love and desire can tame even the fiercest of gods.",
    focus: { x: 8, y: 68, scale: 2 },
  },
  {
    id: "shore",
    kicker: "Chapter 05 / The Shore",
    title: "Panic on the Sand",
    text: "While the handmaidens on the shore are left in a state of dramatic panic, the sea carries the story farther away from them with every second.",
    focus: { x: 68, y: 58, scale: 1.1 },
  },
  {
    id: "contemplation",
    kicker: "Chapter 06 / Contemplation",
    title: "Now It's Your Turn",
    text: "Every stroke still holds details waiting to be found. Step into the gallery and keep exploring the stories hidden in each canvas.",
    focus: { x: 50, y: 50, scale: "fit" },
  },
];

// ======================= FUNÇÕES AUXILIARES =======================

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

// Tamanho da pintura dentro do cartão (preenche o cartão, sem distorcer)
function getLayout(box: Box) {
  const cover = Math.max(box.w / ARTWORK_WIDTH, box.h / ARTWORK_HEIGHT);

  return {
    imgW: ARTWORK_WIDTH * cover,
    imgH: ARTWORK_HEIGHT * cover,
  };
}

// Converte o ponto de foco (em % da PINTURA) em scale + translate (px)
function getTransform(focus: Focus, box: Box) {
  const { imgW, imgH } = getLayout(box);
  const isFit = focus.scale === "fit";

  // "fit": a obra inteira cabe no cartão
  const scale = isFit
    ? Math.min(box.w / imgW, box.h / imgH)
    : (focus.scale as number);

  // Quanto a pintura ampliada "sobra" do cartão (limite para não mostrar borda vazia)
  const limitX = Math.max(0, (imgW * scale - box.w) / 2);
  const limitY = Math.max(0, (imgH * scale - box.h) / 2);

  const x = clamp(-((focus.x - 50) / 100) * imgW * scale, -limitX, limitX);
  const y = isFit
    ? -box.h * FIT_LIFT
    : clamp(-((focus.y - 50) / 100) * imgH * scale, -limitY, limitY);

  return { scale, x, y };
}

// ======================= COMPONENTE =======================

export default function StoryViewer() {
  const total = CHAPTERS.length;
  const lastIndex = total - 1;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [box, setBox] = useState<Box>({ w: 0, h: 0 });

  const stageRef = useRef<HTMLElement>(null);
  const progress = useMotionValue(0);
  const pressStart = useRef(0);
  const reduceMotion = useReducedMotion();

  const chapter = CHAPTERS[index];
  const { imgW, imgH } = getLayout(box);

  // ---------- MEDE O CARTÃO (muda com o tamanho da tela) ----------
  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;

    const update = () => setBox({ w: element.clientWidth, h: element.clientHeight });

    update();

    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  // ---------- NAVEGAÇÃO ----------
  const goNext = useCallback(() => {
    setIndex((current) => Math.min(current + 1, lastIndex));
  }, [lastIndex]);

  const goPrev = useCallback(() => {
    if (index === 0) progress.set(0);
    setIndex((current) => Math.max(current - 1, 0));
  }, [index, progress]);

  // ---------- RESET DA BARRA AO TROCAR DE CAPÍTULO ----------
  useEffect(() => {
    progress.set(0);
  }, [index, progress]);

  // ---------- TIMER (para quando o usuário segura a tela) ----------
  useEffect(() => {
    if (paused) return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = now - last;
      last = now;

      const next = progress.get() + delta / CHAPTER_DURATION;

      if (next >= 1) {
        progress.set(1);
        // No último capítulo o story termina e fica parado na CTA
        if (index < lastIndex) setIndex(index + 1);
        return;
      }

      progress.set(next);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [paused, index, lastIndex, progress]);

  // ---------- ATALHOS DE TECLADO ----------
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrev();
      if (event.key === " ") {
        event.preventDefault();
        setPaused((current) => !current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  // ---------- GESTOS: segurar pausa, toque curto navega ----------
  const handlePointerDown = () => {
    pressStart.current = Date.now();
    setPaused(true);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const heldFor = Date.now() - pressStart.current;
    setPaused(false);

    if (heldFor > HOLD_LIMIT) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;

    if (clickX < rect.width * 0.3) goPrev();
    else goNext();
  };

  // Elementos clicáveis dentro do stage não podem disparar a navegação do toque
  const stopPointer = (event: React.PointerEvent) => event.stopPropagation();

  return (
    <main className={styles.storyPage}>
      {/* Fundo desfocado com a própria pintura */}
      <div className={styles.ambient} aria-hidden="true">
        <Image src={ARTWORK_SRC} alt="" fill sizes="100vw" />
      </div>

      <button
        type="button"
        className={`${styles.navBtn} ${styles.navPrev}`}
        onClick={goPrev}
        disabled={index === 0}
        aria-label="Previous chapter"
      >
        <ChevronLeft size={22} />
      </button>

      <section
        ref={stageRef}
        className={styles.stage}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => setPaused(false)}
        onPointerCancel={() => setPaused(false)}
      >
        {/* Pintura com zoom e pan por capítulo (só monta depois de medir o cartão) */}
        {box.w > 0 && (
          <motion.div
            className={styles.imageWrap}
            style={{ width: imgW, height: imgH }}
            initial={false}
            animate={getTransform(chapter.focus, box)}
            transition={{
              duration: reduceMotion ? 0 : 1.4,
              ease: [0.33, 1, 0.68, 1],
            }}
          >
            <Image
              src={ARTWORK_SRC}
              alt="Main artwork of the Art Vault gallery"
              fill
              priority
              draggable={false}
              sizes="1600px"
              className={styles.artwork}
            />
          </motion.div>
        )}

        <div className={styles.overlay} />

        {/* Barras de progresso + cabeçalho */}
        <div className={styles.topBar}>
          <div className={styles.bars}>
            {CHAPTERS.map((item, i) => (
              <div key={item.id} className={styles.bar}>
                {i < index && (
                  <div className={styles.barFill} style={{ transform: "scaleX(1)" }} />
                )}
                {i === index && (
                  <motion.div className={styles.barFill} style={{ scaleX: progress }} />
                )}
              </div>
            ))}
          </div>

          <div className={styles.header}>
            <Link
              href="/"
              className={styles.brand}
              onPointerDown={stopPointer}
              onPointerUp={stopPointer}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#D4AF37"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/>
                <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/>
                <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/>
                <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>
                <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>
              </svg>
              <span>Art Vault · Story</span>
            </Link>

            <Link
              href="/"
              className={styles.close}
              aria-label="Close story"
              onPointerDown={stopPointer}
              onPointerUp={stopPointer}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" /><path d="m6 6 12 12" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Texto do capítulo */}
        <div className={styles.content}>
          <AnimatePresence mode="wait">
            <motion.div
              key={chapter.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
            >
              <span className={`${styles.kicker} ${satoshiLight.className}`}>{chapter.kicker}</span>
              <h1 className={`${styles.title} ${leotaroFree.className}`}>{chapter.title}</h1>
              <p className={`${styles.text} ${satoshiLight.className}`}>{chapter.text}</p>

              {index === lastIndex && (
                <Link
                  href="/artVault_bd"
                  className={styles.cta}
                  onPointerDown={stopPointer}
                  onPointerUp={stopPointer}
                >
                  Visit the Gallery
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <button
        type="button"
        className={`${styles.navBtn} ${styles.navNext}`}
        onClick={goNext}
        disabled={index === lastIndex}
        aria-label="Next chapter"
      >
        <ChevronRight size={22} />
      </button>
    </main>
  );
}