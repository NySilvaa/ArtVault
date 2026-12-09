"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";

import styles from "@/public/css/artworkGallery.module.css";
import { getArtworksAction } from "@/app/actions/artworks";
import type { GalleryArtwork, GalleryArtworksPage } from "@/app/actions/types/artworks";
import { useDialog } from "@/libs/hooks/useDialog";

const subscribe = () => () => {};

interface ArtworkGalleryProps {
  initial: GalleryArtworksPage;
  artistId?: string;      // mantém o filtro nas páginas seguintes
  search?: string;
  pageSize?: number;
  showArtist?: boolean;   // false em páginas de um artista só
  showLoadMore?: boolean; // false para uma prévia fixa (ex.: 6 obras na home)
  className?: string;     // para trocar as cores (variáveis --gallery-*)
}

const formatYear = (year: number) => (year < 0 ? `${Math.abs(year)} BC` : String(year));
const dateOf = (artwork: GalleryArtwork) =>
  artwork.dateLabel || (artwork.year != null ? formatYear(artwork.year) : "");

export default function ArtworkGallery({
  initial,
  artistId,
  search,
  pageSize = 24,
  showArtist = true,
  showLoadMore = true,
  className = "",
}: ArtworkGalleryProps) {
  const [items, setItems] = useState(initial.items);
  const [total, setTotal] = useState(initial.total);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const dialogRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  const current = selected !== null ? items[selected] : null;

  const close = useCallback(() => setSelected(null), []);
  const go = useCallback(
    (delta: number) =>
      setSelected((index) => (index === null ? index : (index + delta + items.length) % items.length)),
    [items.length]
  );

  useDialog(selected !== null, close, dialogRef);

  // Setas do teclado no visualizador
  useEffect(() => {
    if (selected === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selected, go]);

  const loadMore = () => {
    setError(null);

    startTransition(async () => {
      const result = await getArtworksAction({ artistId, search, limit: pageSize, offset: items.length });

      if (!result.success) {
        setError(result.error);
        return;
      }

      setItems((previous) => {
        const known = new Set(previous.map((item) => item.id));
        return [...previous, ...result.data.items.filter((item) => !known.has(item.id))];
      });
      setTotal(result.data.total);
      setHasMore(result.data.hasMore);
    });
  };

  if (items.length === 0) {
    return <p className={`${styles.gallery} ${styles.empty} ${className}`}>No artworks to show yet.</p>;
  }

  return (
    <div className={`${styles.gallery} ${className}`}>
      <ul className={styles.grid}>
        {items.map((item, index) => {
          const date = dateOf(item);
          const byline = showArtist && item.artist_name ? ` by ${item.artist_name}` : "";

          return (
            <li key={item.id}>
              <button
                type="button"
                className={styles.card}
                onClick={() => setSelected(index)}
                aria-label={`View ${item.title}${byline}`}
              >
                <span className={styles.thumb}>
                  <Image src={item.image} alt="" fill sizes="(max-width: 480px) 100vw, (max-width: 900px) 50vw, 25vw" />
                </span>
                <span className={styles.caption}>
                  <span className={styles.title}>{item.title}</span>
                  {showArtist && item.artist_name && <span className={styles.sub}>{item.artist_name}</span>}
                  {date && <span className={styles.sub}>{date}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {showLoadMore && (
        <div className={styles.footer}>
          <p className={styles.status} aria-live="polite">
            Showing {items.length} of {total}
          </p>

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}

          {hasMore && (
            <button type="button" className={styles.more} onClick={loadMore} disabled={isPending} aria-busy={isPending}>
              {isPending ? "Loading..." : "Load more"}
            </button>
          )}
        </div>
      )}

      {mounted &&
        current &&
        createPortal(
          <div className={styles.overlay} onClick={close}>
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="artwork-viewer-title"
              className={styles.viewer}
              onClick={(event) => event.stopPropagation()}
            >
              <button type="button" className={styles.viewerClose} onClick={close} aria-label="Close">
                ×
              </button>

              <div className={styles.viewerImage}>
                <Image
                  key={current.id}
                  src={current.image}
                  alt={current.title}
                  width={current.width ?? 1200}
                  height={current.height ?? 900}
                  sizes="(max-width: 900px) 100vw, 60vw"
                  priority
                />
              </div>

              <div className={styles.viewerInfo}>
                <h2 id="artwork-viewer-title">{current.title}</h2>
                {showArtist && current.artist_name && <p className={styles.viewerArtist}>{current.artist_name}</p>}

                {[dateOf(current), current.medium].some(Boolean) && (
                  <p className={styles.viewerMeta}>{[dateOf(current), current.medium].filter(Boolean).join(" · ")}</p>
                )}

                {current.description && <p className={styles.viewerText}>{current.description}</p>}

                {current.tags.length > 0 && (
                  <ul className={styles.tags}>
                    {current.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                )}

                {items.length > 1 && selected !== null && (
                  <div className={styles.viewerNav}>
                    <button type="button" onClick={() => go(-1)} aria-label="Previous artwork">
                      ←
                    </button>
                    <span aria-live="polite">
                      {selected + 1} / {items.length}
                    </span>
                    <button type="button" onClick={() => go(1)} aria-label="Next artwork">
                      →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}