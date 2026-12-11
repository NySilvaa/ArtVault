import "server-only";
import type { Document } from "mongodb";
import { getMongoClient } from "@/libs/Database";
import type { PainterCard } from "@/app/actions/types/artists";

const MAX_ARTISTS = 100;
const logTiming = process.env.LOG_TIMING === "1";

const PROJECTION = {
  stage_name: 1,
  followers: 1,
  artworks: 1,
  cover_photo: {
    $cond: [
      { $regexMatch: { input: { $ifNull: ["$cover_photo", ""] }, regex: "^data:" } },
      "__stored__",
      { $ifNull: ["$cover_photo", ""] },
    ],
  },
};

export async function getPaintersOverview(userId: string | null): Promise<PainterCard[]> {
  const startedAt = performance.now();
  const step = (label: string, since: number) => {
    if (logTiming) console.log(`[painters] ${label}: ${Math.round(performance.now() - since)} ms`);
  };

  const client = await getMongoClient();
  step("conexão", startedAt);
  const db = client.db("artVault");

  const since = performance.now();
  const [artists, followedRows] = await Promise.all([
    db.collection("artists").find({}).project(PROJECTION).sort({ stage_name: 1 }).limit(MAX_ARTISTS).toArray(),
    userId
      ? db.collection("followed_artists").find({ user_id: userId }).project({ artist_id: 1 }).toArray()
      : Promise.resolve([] as Document[]),
  ]);
  step("artistas + seguidos", since);

  const followedIds = new Set(followedRows.map((row) => String(row.artist_id)));

  step("total", startedAt);

  return artists.map((doc) => {
    const id = doc._id.toString();
    return {
      id,
      stage_name: String(doc.stage_name ?? ""),
      cover_photo:
        doc.cover_photo === "__stored__"
          ? `/api/artists/${id}/cover`
          : typeof doc.cover_photo === "string"
            ? doc.cover_photo
            : "",
      artworks: doc.artworks != null ? String(doc.artworks) : "0",
      followers: typeof doc.followers === "number" && Number.isFinite(doc.followers) ? doc.followers : Number(doc.followers) || 0,
      following: followedIds.has(id),
    };
  });
}