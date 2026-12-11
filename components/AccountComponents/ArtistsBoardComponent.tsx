"use client";

import { useState, type CSSProperties } from "react";

import styles from "@/public/css/artistsFollowed.module.css";
import { satoshiLight } from "@/libs/fonts";
import { toggleFollowArtist } from "@/app/actions/followingArtist";
import type { PainterCard } from "@/app/actions/types/artists";
import { FollowButton } from "./FollowButtonComponent";

// Aspas e quebras de linha na URL não escapam do url("...")
const coverStyle = (photo?: string): CSSProperties | undefined =>
  photo ? { backgroundImage: `url("${photo.replace(/["\\\r\n]/g, encodeURIComponent)}")` } : undefined;

function UsersIcon() {
  return (
    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 21a8 8 0 0 0-16 0" />
      <circle cx="10" cy="8" r="5" />
      <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />
    </svg>
  );
}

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

interface ArtistCardProps {
  painter: PainterCard;
  pending: boolean;
  onToggle: () => void;
}

function ArtistCard({ painter, pending, onToggle }: ArtistCardProps) {
  return (
    <article className={`${styles.cardArtists} ${styles.cardIndividual}`} style={coverStyle(painter.cover_photo)}>
      <div className={styles.border}>
        <h3 className={styles.nameAuthor}>{painter.stage_name}</h3>

        <ul className={styles.icons}>
          <li className={styles.fa}>
            <UsersIcon /> {painter.followers}
            <span className="sr-only"> followers</span>
          </li>
          <li className={styles.fa}>
            <PaletteIcon /> {painter.artworks}
            <span className="sr-only"> artworks</span>
          </li>
          <li className={styles.fa}>
            <FollowButton artistName={painter.stage_name} following={painter.following} pending={pending} onToggle={onToggle} />
          </li>
        </ul>
      </div>
    </article>
  );
}

export default function ArtistsBoard({ initialPainters }: { initialPainters: PainterCard[] }) {
  const [painters, setPainters] = useState(initialPainters);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const following = painters.filter((painter) => painter.following);
  const suggested = painters.filter((painter) => !painter.following);

  // Idempotente: aplicar o mesmo valor duas vezes não muda nada
  const applyFollowing = (id: string, value: boolean) =>
    setPainters((previous) =>
      previous.map((painter) =>
        painter.id !== id || painter.following === value
          ? painter
          : { ...painter, following: value, followers: Math.max(0, painter.followers + (value ? 1 : -1)) }
      )
    );

  const handleToggle = async (painter: PainterCard) => {
    const { id } = painter;
    if (pendingIds.has(id)) return;

    const next = !painter.following;
    setError(null);
    setPendingIds((previous) => new Set(previous).add(id));
    applyFollowing(id, next); // o card muda de lista na hora

    try {
      const result = await toggleFollowArtist(id);
      if (!result.success || result.following === null) throw new Error(result.message);

      applyFollowing(id, result.following); // o servidor decide o estado final
      setAnnouncement(`${result.following ? "Now following" : "Unfollowed"} ${painter.stage_name}.`);
    } catch (caught) {
      applyFollowing(id, !next); // desfaz
      setError(caught instanceof Error && caught.message ? caught.message : "Could not update this artist. Please try again.");
    } finally {
      setPendingIds((previous) => {
        const copy = new Set(previous);
        copy.delete(id);
        return copy;
      });
    }
  };

  return (
    <div className={`${styles.container} container`}>
      <section className={styles.artists_section}>
        <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
        {error && <p role="alert" className={styles.statusMsg}>{error}</p>}

        <div className={styles.artist_tittle}>
          <h2>Artists Followed</h2>
          <div className={`${styles.artist_tittle_desc} ${satoshiLight.className}`}>
            Watch your favorite creators bloom. Your personal collection of vibrant art and inspiration.
          </div>
        </div>

        <section className={styles.artists_wp}>
          {following.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>You aren&apos;t following anyone yet.</h3>
              <p className={satoshiLight.className}>
                Looks like your feed is empty! Browse our <strong>Suggested Artists</strong> below and start building your custom gallery.
              </p>
            </div>
          ) : (
            <div className={styles.container_artists}>
              {following.map((painter) => (
                <ArtistCard key={painter.id} painter={painter} pending={pendingIds.has(painter.id)} onToggle={() => handleToggle(painter)} />
              ))}
            </div>
          )}
        </section>

        <div className={styles.artist_tittle}>
          <h2>Suggested Artists</h2>
          <div className={`${styles.artist_tittle_desc} ${satoshiLight.className}`}>
            Uncover fresh inspiration. Discover new artists and expanding universes waiting to be explored.
          </div>
        </div>

        <section className={styles.artists_wp}>
          {suggested.length === 0 ? (
            <p className={styles.statusMsg}>No new artists to suggest right now.</p>
          ) : (
            <div className={styles.container_artists}>
              {suggested.map((painter) => (
                <ArtistCard key={painter.id} painter={painter} pending={pendingIds.has(painter.id)} onToggle={() => handleToggle(painter)} />
              ))}
            </div>
          )}
        </section>
      </section>
    </div>
  );
}