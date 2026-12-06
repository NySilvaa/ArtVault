import { ObjectId } from "mongodb";
import { getMongoClient } from "@/libs/Database";
import { getOptionalUserId } from "@/app/api/graphql/auth";
import { imageResponse } from "@/libs/images/imageResponse";

const SLOTS = ["profile", "second", "third"] as const;

export async function GET(_req: Request, { params }: { params: Promise<{ slot: string }> }) {
  const { slot } = await params;
  const index = SLOTS.indexOf(slot as (typeof SLOTS)[number]);
  if (index === -1) return new Response("Not found", { status: 404 });

  const userId = await getOptionalUserId();
  if (!userId) return new Response("Unauthorized", { status: 401, headers: { "Cache-Control": "no-store" } });

  const client = await getMongoClient();
  const user = await client
    .db("artVault")
    .collection("users")
    .findOne({ _id: new ObjectId(userId) }, { projection: { profile_photo: 1, complementary_img: 1 } });

  const stored = index === 0 ? user?.profile_photo : user?.complementary_img?.[index - 1];
  return imageResponse(stored, { visibility: "private" });
}