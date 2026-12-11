import styles from "@/public/css/artistsFollowed.module.css";

export default function Loading() {
  return (
    <div className={`${styles.container} container`} aria-busy="true">
      <p className="sr-only" role="status">Loading artists...</p>
      <div className={styles.container_artists}>
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className={`${styles.cardArtists} ${styles.skeleton}`} />
        ))}
      </div>
    </div>
  );
}