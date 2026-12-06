"use client";

import { useState, type ButtonHTMLAttributes, type MouseEvent } from "react";
import styles from "@/public/css/RippleButton.module.css";

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

export default function RippleButton({
  className = "",
  children,
  onClick,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect(); // currentTarget = o botão, mesmo clicando no ícone
    const size = Math.max(rect.width, rect.height);

    setRipples((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        size,
      },
    ]);

    onClick?.(e);
  };

  const removeRipple = (id: number) =>
    setRipples((prev) => prev.filter((r) => r.id !== id));

  return (
    <button className={`${styles.rippleHost} ${className}`} onClick={handleClick} {...props}>
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className={styles.ink}
          style={{
            left: r.x,
            top: r.y,
            width: r.size * 2,
            height: r.size * 2,
            marginLeft: -r.size,
            marginTop: -r.size,
          }}
          onAnimationEnd={() => removeRipple(r.id)}
        />
      ))}
    </button>
  );
}