import type { Metadata } from "next";

import styles from "@/public/css/artistsFollowed.module.css";
import { getOptionalUserId } from "@/app/api/graphql/auth";
import { getPaintersOverview } from "@/libs/data/painters";
import type { PainterCard } from "@/app/actions/types/artists";
import ArtistsBoard from "@/components/AccountComponents/ArtistsBoardComponent";

export const metadata: Metadata = {
  title: "Art Vault - Art Gallery | Artists Followed",
  description: "Keep up with the artists you follow and discover new ones.",
};

export default async function ArtistsFollowedPage() {
  let painters: PainterCard[] | null = null;

  try {
    const userId = await getOptionalUserId();
    painters = await getPaintersOverview(userId);
  } catch (error) {
    console.error("Erro ao carregar os artistas:", error);
  }

  if (!painters) {
    return (
      <div className={`${styles.container} container`}>
        <p role="alert" className={styles.statusMsg}>
          We couldn&apos;t load the artists right now. Please refresh the page.
        </p>
      </div>
    );
  }

  return <ArtistsBoard initialPainters={painters} />;
}