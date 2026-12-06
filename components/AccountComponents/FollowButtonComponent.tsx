"use client";

import { useState, useTransition } from "react";
import { toggleFollowArtist } from "@/app/actions/followingArtist";

interface FollowButtonProps {
  idArtist: string;
  artistName: string;
  followedArtist?: boolean;
  className?: string;
}

export function FollowButton({ idArtist, artistName, followedArtist = false, className }: FollowButtonProps) {
  const [following, setFollowing] = useState(followedArtist);
  const [lastProp, setLastProp] = useState(followedArtist);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Se o servidor reenviar outro valor (depois do revalidate), acompanha
  if (followedArtist !== lastProp) {
    setLastProp(followedArtist);
    setFollowing(followedArtist);
  }

  const handleClick = () => {
    setError(null);
    startTransition(async () => {
      const result = await toggleFollowArtist(idArtist);

      if (!result.success || result.following === null) {
        setError(result.message ?? "Could not update this artist. Please try again.");
        return;
      }

      setFollowing(result.following);
    });
  };

  const label = `${following ? "Unfollow" : "Follow"} ${artistName}`;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label={label}
        aria-pressed={following}
        title={error ?? label}
        className={className}
        style={{
          background: "transparent",
          border: "none",
          cursor: isPending ? "wait" : "pointer",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 0,
          color: "inherit",
        }}
      >
        {isPending ? (
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        ) : following ? (
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" /><path d="M12 5v14" />
          </svg>
        )}
      </button>
      {error && <span role="alert" className="sr-only">{error}</span>}
    </>
  );
}