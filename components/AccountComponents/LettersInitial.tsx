"use client";
import { motion, type AnimationControls } from "motion/react";
import Image from 'next/image';
import styles from "@/public/css/account.module.css";


interface LettersInitialProps {
  textControls: AnimationControls;   // era any
  imageControls: AnimationControls;
}

export default function LettersInitial({ textControls, imageControls }: LettersInitialProps) {
  
  const containerVariants = {
    visible: { transition: { staggerChildren: 0.15 } },
    exit: { transition: { staggerChildren: 0 } } 
  };

  const textItemVariants = {
    hidden: { y: "110%", opacity: 1 },
    visible: { 
      y: "0%", 
      opacity: 1,
      transition: { duration: 0.8, ease: [0.33, 1, 0.68, 1] } 
    },
    exit: { 
      y: "-110%", 
      transition: { duration: 0.6, ease: [0.45, 0, 0.55, 1] } 
    }
  };

  const imageVariants = {
    hidden: { 
      opacity: 0,
      width: 0,   
      marginLeft: 0,
      marginRight: 0
    },
    visible: { 
      opacity: 1, 
      width: "auto",
      marginLeft: 15, 
      marginRight: 15,
      transition: { 
        width: { duration: 0.8, ease: [0.33, 1, 0.68, 1] },
        opacity: { duration: 0.4 }
      }
    },
    exit: {
      y: "-110%",
      transition: { duration: 0.6 }
    }
  };

  return (
    <section className={`${styles.lettersInitial} lettersInital`} aria-hidden="true">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={textControls}
      >
        {/* Linha 1: Playful */}
        <div style={{ overflow: 'hidden' }}>
          <motion.h1 variants={textItemVariants} style={{ display: 'flex', alignItems: 'center' }}>
            <span>Play</span>
            <motion.div
              variants={imageVariants}
              initial="hidden"
              animate={imageControls}
              style={{ overflow: 'hidden', display: 'flex', alignItems: 'center' }}
            >
              <Image width={170} height={170} alt="" src="/images/artvault-bg2.jpg" style={{ borderRadius: '8px', minWidth: '170px' }} priority />
            </motion.div>
            <span>ful</span>
          </motion.h1>
        </div>

        {/* Linha 2: People First */}
        <div style={{ overflow: 'hidden' }}>
          <motion.h1 variants={textItemVariants} style={{ display: 'flex', alignItems: 'center' }}>
            <span>People</span>
            <motion.div
              variants={imageVariants}
              initial="hidden"
              animate={imageControls}
              style={{ overflow: 'hidden', display: 'flex', alignItems: 'center' }}
            >
              <Image width={170} height={170} alt="" src="/images/artvault-bg3.jpg" style={{ borderRadius: '8px', minWidth: '170px' }} priority />
            </motion.div>
            <span>first</span>
          </motion.h1>
        </div>

        {/* Linha 3: Premium */}
        <div style={{ overflow: 'hidden' }}>
          <motion.h1 variants={textItemVariants} style={{ display: 'flex', alignItems: 'center' }}>
            <span>Premium</span>
            <motion.div
              variants={imageVariants}
              initial="hidden"
              animate={imageControls}
              style={{ overflow: 'hidden', display: 'flex', alignItems: 'center' }}
            >
              {/* Note: Aqui o marginLeft da variante imageVariants cria o espaço após a palavra */}
              <Image width={170} height={170} alt="" src="/images/artvault-bg4.jpg" style={{ borderRadius: '8px', minWidth: '170px' }} priority />
            </motion.div>
          </motion.h1>
        </div>
      </motion.div>
    </section>
  );
}