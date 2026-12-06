"use client";

import React, { useRef, useLayoutEffect, useState } from "react";
import {
  motion, useScroll, useSpring, useTransform, useMotionValue,
  useVelocity, useAnimationFrame, useInView, useReducedMotion,
} from "motion/react";

import styles from "@/public/css/art-vault-bd.module.css";

interface VelocityMapping {
  input: [number, number];
  output: [number, number];
}

interface SharedProps {
  scrollContainerRef?: React.RefObject<HTMLElement>;
  className?: string;
  damping?: number;
  stiffness?: number;
  numCopies?: number;
  velocityMapping?: VelocityMapping;
  parallaxClassName?: string;
  scrollerClassName?: string;
  parallaxStyle?: React.CSSProperties;
  scrollerStyle?: React.CSSProperties;
}

interface VelocityTextProps extends SharedProps {
  children: React.ReactNode;
  baseVelocity: number;
}

interface ScrollVelocityProps extends SharedProps {
  texts: React.ReactNode[];
  velocity?: number;
}

function useElementWidth<T extends HTMLElement>(ref: React.RefObject<T | null>): number {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(el.offsetWidth);
    update();
    const observer = new ResizeObserver(update); // também cobre o carregamento da fonte
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

function wrap(min: number, max: number, v: number): number {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

function VelocityText({
  children,
  baseVelocity,
  scrollContainerRef,
  className = "",
  damping = 50,
  stiffness = 400,
  numCopies = 6,
  velocityMapping = { input: [0, 1000], output: [0, 5] },
  parallaxClassName,
  scrollerClassName = "",
  parallaxStyle,
  scrollerStyle,
}: VelocityTextProps) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll(scrollContainerRef ? { container: scrollContainerRef } : {});
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping, stiffness });
  const velocityFactor = useTransform(smoothVelocity, velocityMapping.input, velocityMapping.output, { clamp: false });

  const rootRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLSpanElement>(null);
  const copyWidth = useElementWidth(copyRef);
  const inView = useInView(rootRef);
  const reduceMotion = useReducedMotion();

  const x = useTransform(baseX, (v) => (copyWidth === 0 ? "0px" : `${wrap(-copyWidth, 0, v)}px`));

  const directionFactor = useRef(1);
  useAnimationFrame((_, delta) => {
    if (reduceMotion || !inView) return;

    const factor = velocityFactor.get();
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);

    if (factor < 0) directionFactor.current = -1;
    else if (factor > 0) directionFactor.current = 1;

    moveBy += directionFactor.current * moveBy * factor;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div ref={rootRef} className={parallaxClassName} style={parallaxStyle}>
      <motion.div className={`${scrollerClassName} ${styles.scroller}`} style={{ x, ...scrollerStyle }}>
        {Array.from({ length: numCopies }, (_, i) => (
          // só a primeira cópia é lida por leitores de tela
          <span className={className} key={i} ref={i === 0 ? copyRef : undefined} aria-hidden={i === 0 ? undefined : true}>
            {children}&nbsp;
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export const ScrollLetters: React.FC<ScrollVelocityProps> = ({
  texts = [],
  velocity = 100,
  parallaxClassName = styles.parallax,
  ...rest
}) => (
  <section className={styles.lettersSection}>
    {texts.map((text, index) => (
      <VelocityText
        key={index}
        baseVelocity={index % 2 !== 0 ? -velocity : velocity}
        parallaxClassName={parallaxClassName}
        {...rest}
      >
        {text}
      </VelocityText>
    ))}
  </section>
);

export default ScrollLetters;