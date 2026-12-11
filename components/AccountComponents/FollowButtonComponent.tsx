"use client";

interface FollowButtonProps {
  artistName: string;
  following: boolean;
  pending?: boolean;
  onToggle: () => void;
  className?: string;
}

export function FollowButton({ artistName, following, pending = false, onToggle, className }: FollowButtonProps) {
  const label = `${following ? "Unfollow" : "Follow"} ${artistName}`;

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={pending}
      aria-label={label}
      aria-pressed={following}
      title={label}
      className={className}
      style={{
        background: "transparent",
        border: "none",
        cursor: pending ? "wait" : "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        color: "inherit",
      }}
    >
      {pending ? (
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      ) : following ? (
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </svg>
      )}
    </button>
  );
}