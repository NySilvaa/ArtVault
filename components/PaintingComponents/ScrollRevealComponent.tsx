"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "motion/react";
import styles from "@/public/css/painting.module.css";

interface RevealTextProps {
  text: string;
  className?: string;
}

export default function ScrollRevealText({ text, className = "" }: RevealTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 20%"],
  });

  const words = text.trim().split(/\s+/);
  const totalLetters = words.reduce((sum, word) => sum + word.length, 0);
  let letterIndex = 0;

  return (
    <p ref={ref} className={`${className} ${styles.textReveal}`} style={{ lineHeight: 1.2 }}>
      {/* leitores de tela leem o texto inteiro, e não letra por letra */}
      <span className="sr-only">{text}</span>

      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          // a palavra é um bloco único: a linha nunca quebra no meio dela
          <span key={wordIndex} style={{ display: "inline-block", whiteSpace: "nowrap", marginRight: "0.3em", fontSize: "4rem" }}>
            {word.split("").map((letter) => {
              const start = letterIndex / totalLetters;
              const key = letterIndex++;
              return (
                <AnimatedLetter key={key} progress={scrollYProgress} range={[start, start + 0.08]} reduceMotion={!!reduceMotion}>
                  {letter}
                </AnimatedLetter>
              );
            })}
          </span>
        ))}
      </span>
    </p>
  );
}

interface AnimatedLetterProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  reduceMotion: boolean;
}

function AnimatedLetter({ children, progress, range, reduceMotion }: AnimatedLetterProps) {
  const opacity = useTransform(progress, range, [reduceMotion ? 1 : 0.03, 1]);

  return <motion.span style={{ opacity, display: "inline-block" }}>{children}</motion.span>;
}