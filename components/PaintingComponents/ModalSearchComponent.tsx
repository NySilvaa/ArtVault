"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";

import styles from "@/public/css/painting.module.css";
import { searchArtworksAction } from "@/app/actions/artworkSearch";
import type { ArtworkResult } from "@/app/actions/types/artists";

interface ArtSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectArtist: (artistId: string) => void;
}

type Status = "idle" | "loading" | "done" | "error";

interface SearchResponse {
  key: string;
  data: ArtworkResult[];
  error: boolean;
}

// Fora do componente: o useSyncExternalStore precisa de uma função estável
const subscribe = () => () => {};

export default function ArtSearchModal({ isOpen, onClose, onSelectArtist }: ArtSearchModalProps) {
  const [authorSearch, setAuthorSearch] = useState("");
  const [artSearch, setArtSearch] = useState("");
  const [response, setResponse] = useState<SearchResponse | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  // Valores derivados da busca: não são estado, então não precisam de setState dentro de effect
  const author = authorSearch.trim();
  const art = artSearch.trim();
  const hasQuery = Boolean(author || art);
  const queryKey = `${author}\u0000${art}`;

  // Só vale a resposta que corresponde ao que está digitado agora
  const current = response?.key === queryKey ? response : null;
  const status: Status = !hasQuery ? "idle" : !current ? "loading" : current.error ? "error" : "done";
  const results = hasQuery && current ? current.data : [];

  // Foco, Esc, trava de rolagem e retorno do foco ao fechar
  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button, input, [href]");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  // Busca com debounce. O setState só roda DEPOIS da resposta (dentro do callback), nunca direto no efeito
  useEffect(() => {
    if (!isOpen || !hasQuery) return;

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const { data, error } = await searchArtworksAction(author, art);
        if (!cancelled) setResponse({ key: queryKey, data, error: Boolean(error) });
      } catch {
        if (!cancelled) setResponse({ key: queryKey, data: [], error: true });
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, hasQuery, author, art, queryKey]);

  const reset = () => {
    setAuthorSearch("");
    setArtSearch("");
    setResponse(null);
  };

  const handleSelect = (artistId: string) => {
    onSelectArtist(artistId);
    onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence onExitComplete={reset}>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="art-search-title"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`${styles.modalBoxPainting} relative z-10 w-full max-w-lg bg-white rounded-[20px] shadow-2xl p-6 border border-gray-100`}
          >
            <div className={`${styles.tittleBoxPainting} flex justify-between items-center mb-6`}>
              <h2 id="art-search-title" className="text-xl font-semibold text-gray-900 txtBlue">Search artists</h2>
              <button type="button" onClick={onClose} aria-label="Close search" className="text-gray-500 hover:text-gray-800 transition p-1">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div className={styles.paintingBox}>
                <label htmlFor="authorSearch" className="block text-sm text-gray-600 mb-1 ml-1 font-medium">Artist name</label>
                <input
                  id="authorSearch"
                  type="search"
                  autoFocus
                  autoComplete="off"
                  value={authorSearch}
                  onChange={(e) => setAuthorSearch(e.target.value)}
                  placeholder="Search by artist..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition text-gray-700 bg-white"
                />
              </div>

              <div className={styles.paintingBox}>
                <label htmlFor="artSearch" className="block text-sm text-gray-600 mb-1 ml-1 font-medium">Artwork name</label>
                <input
                  id="artSearch"
                  type="search"
                  autoComplete="off"
                  value={artSearch}
                  onChange={(e) => setArtSearch(e.target.value)}
                  placeholder="Search by artwork..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition text-gray-700 bg-white"
                />
              </div>
            </div>

            <div>
              <h3 className={`text-sm mb-3 ml-1 font-medium ${styles.tittleResultsPaintings}`}>Results</h3>
              <div className="max-h-64 overflow-y-auto pr-2" aria-live="polite">
                {status === "loading" ? (
                  <p className="text-sm text-gray-600 text-center py-6">Searching...</p>
                ) : status === "error" ? (
                  <p className="text-sm text-gray-600 text-center py-6">Something went wrong. Please try again.</p>
                ) : results.length > 0 ? (
                  <ul className="space-y-1">
                    {results.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(item.artist_id)}
                          className={`${styles.resultsPainting} w-full flex items-center p-3 hover:bg-gray-50 rounded-xl transition text-left group cursor-pointer border-none bg-transparent`}
                        >
                          <div className="flex-1 min-w-0">
                            <p className="txtBlue text-[15px] font-medium text-gray-900 group-hover:text-indigo-600 transition truncate">{item.title}</p>
                            <p className="text-sm text-gray-600 truncate">{item.artist_name}</p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : hasQuery ? (
                  <p className="text-sm text-gray-600 text-center py-6">No matches found.</p>
                ) : (
                  <p className="text-sm text-gray-600 text-center py-6">Type an artist or artwork name to search.</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}