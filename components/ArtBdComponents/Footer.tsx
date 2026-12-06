"use client";

import { leotaroFree } from "@/libs/fonts";
import styles from "@/public/css/art-vault-bd.module.css";
import { motion, useScroll, useTransform } from "framer-motion";

export default function Footer(){
    const { scrollYProgress } = useScroll();

    const opacityAnimate = useTransform(scrollYProgress, [0.95, 1], [0, 1]);
    const displayAnimate = useTransform(scrollYProgress, [0.95, 1], ["none", "flex"]);
    // Antes do fim da página o footer não deve capturar mouse/cliques do conteúdo atrás dele
    const pointerEventsAnimate = useTransform(scrollYProgress, [0.95, 1], ["none", "auto"]);

    return (
        <motion.footer
            className={styles.footer_artVault}
            style={{ pointerEvents: pointerEventsAnimate }}
        >
            <motion.div style={{ opacity: opacityAnimate, display: displayAnimate }}>
                <div className={styles.btnFooter}></div>
            </motion.div>

            <motion.div style={{ display: displayAnimate }}>
                <div className={styles.containerFooter}>
                    <div className={styles.contFooter}>
                        <div className={styles.footer_center}>
                            <h3 className={leotaroFree.className}>Thanks For Your Visit</h3>
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.footer>
    );
}