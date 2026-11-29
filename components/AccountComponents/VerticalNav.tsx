"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect, useRef, type MouseEvent } from "react";
import styles from "@/public/css/account.module.css";
import { satoshiBold } from "@/app/layout";
import logout from "@/app/api/logout";

const TRANSITION_MS = 600;

const NAV_ITEMS = [
    { label: "(01)  Home", href: "/Account", className: styles.homeMenuItem },
    { label: "(02)  Artist Followed", href: "/Account/ArtistsFollowed" },
    { label: "(03)  About Me", href: "/Account/AboutMe" },
    { label: "(04)  User Config", href: "/Account/UserConfiguration" },
];

const normalize = (path: string) => path.replace(/\/+$/, "").toLowerCase() || "/";

export default function Verticalnav() {
    const router = useRouter();
    const pathname = usePathname();
    const [isAnimating, setIsAnimating] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        setIsAnimating(false);
    }, [pathname]);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const isCurrentPage = (href: string) => {
        const current = normalize(pathname);
        const target = normalize(href);

        // Home só é "atual" na rota exata; os demais também valem para subrotas (ex.: /Account/Configuration/algo)
        if (target === "/account") return current === target;
        return current === target || current.startsWith(`${target}/`);
    };

    const handleTransition = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
        // Deixa o navegador agir normalmente em Ctrl/Cmd/Shift + clique
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;

        e.preventDefault();
        if (isAnimating || normalize(pathname) === normalize(href)) return;

        setIsAnimating(true);
        timeoutRef.current = setTimeout(() => router.push(href), TRANSITION_MS);
    };

    const handleLogoutClick = (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        if (isAnimating) return;

        setIsAnimating(true);
        timeoutRef.current = setTimeout(async () => {
            try {
                await logout();
                router.push("?logout=true");
            } catch (error) {
                console.error("Erro ao fazer logout:", error);
                setIsAnimating(false); // não deixa a cortina travada
            }
        }, TRANSITION_MS);
    };

    return (
        <>
            <div className={`${styles.curtain} ${isAnimating ? styles.active : ""}`}></div>

            <aside className={styles.asideDash}>
                <nav className="menu_lateral">
                    <ul className={satoshiBold.className}>
                        {NAV_ITEMS.map((item) => {
                            const itemClasses = [
                                item.className,
                                isCurrentPage(item.href) ? styles.currentPage : "",
                            ]
                                .filter(Boolean)
                                .join(" ");

                            return (
                                <li key={item.href} className={itemClasses}>
                                    <Link href={item.href} onClick={(e) => handleTransition(e, item.href)}>
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                        <li>
                            <Link href="?logout=true" onClick={handleLogoutClick}>
                                (05)  Logout
                            </Link>
                        </li>
                    </ul>
                </nav>

                <Link href="/Account" onClick={(e) => handleTransition(e, "/Account")} className={styles.btnHomeAccount}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/>
                        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/>
                        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/>
                        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>
                        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>
                    </svg>
                </Link>
            </aside>
        </>
    );
}