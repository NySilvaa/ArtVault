import type { CSSProperties } from "react";
import type { Metadata } from "next";

import styles from "@/public/css/artistsFollowed.module.css";
import { satoshiLight } from "@/libs/fonts";
import { FollowButton } from "@/components/AccountComponents/FollowButtonComponent";
import { getPaintersFollowed, getPaintersAll } from "@/app/actions/followingArtist";

export const metadata: Metadata = {
  title: "Art Vault - Art Gallery | Artists Followed",
  description: "Keep up with the artists you follow and discover new ones.",
};

interface Painter {
  id: string;
  stage_name: string;
  cover_photo: string;
  artworks: number;
  followers: number;
}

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

function ArtistCard({ painter, isFollowing = false }: { painter: Painter; isFollowing?: boolean }) {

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
            <FollowButton idArtist={painter.id} followedArtist={isFollowing} artistName={painter.stage_name} />
          </li>
        </ul>
      </div>
    </article>
  );
}

export default async function ArtistsFollowedPage() {
 const [all, followed] = await Promise.all([getPaintersAll(), getPaintersFollowed()]);

const following: Painter[] = followed.data ?? [];
const followingIds = new Set(following.map((painter) => painter.id));

const suggested: Painter[] = (all.data ?? []).filter((painter: Painter) => !followingIds.has(painter.id));

  return (
    <div className={`${styles.container} container`}>
      <section className={styles.artists_section}>
        <div className={styles.artist_tittle}>
          <h2>Artists Followed</h2>
          <div className={`${styles.artist_tittle_desc} ${satoshiLight.className}`}>
            Watch your favorite creators bloom. Your personal collection of vibrant art and inspiration.
          </div>
        </div>

        <section className={styles.artists_wp}>
          {followed.error ? (
            <p role="alert" className={styles.statusMsg}>
              We couldn&apos;t load the artists you follow. Please refresh the page.
            </p>
          ) : following.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>You aren&apos;t following anyone yet.</h3>
              <p className={satoshiLight.className}>
                Looks like your feed is empty! Browse our <strong>Suggested Artists</strong> below and start building your custom gallery.
              </p>
            </div>
          ) : (
            <div className={styles.container_artists}>
              {following.map((painter) => (
                <ArtistCard key={painter.id} painter={painter} isFollowing />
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
          {all.error ? (
            <p role="alert" className={styles.statusMsg}>
              We couldn&apos;t load suggested artists. Please refresh the page.
            </p>
          ) : suggested.length === 0 ? (
            <p className={styles.statusMsg}>No new artists to suggest right now.</p>
          ) : (
            <div className={styles.container_artists}>
              {suggested.map((painter) => (
                <ArtistCard key={painter.id} painter={painter} />
              ))}
            </div>
          )}
        </section>
      </section>
    </div>
  );
}