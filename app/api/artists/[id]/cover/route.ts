import { ObjectId } from "mongodb";
import { getMongoClient } from "@/libs/Database";
import { imageResponse } from "@/libs/images/imageResponse";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) return new Response("Not found", { status: 404 });

  const client = await getMongoClient();
  const doc = await client
    .db("artVault")
    .collection("artists")
    .findOne({ _id: new ObjectId(id) }, { projection: { cover_photo: 1 } });

  return imageResponse(doc?.cover_photo);
}