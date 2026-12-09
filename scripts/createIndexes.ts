import { MongoClient } from "mongodb";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI não definida (rode com --env-file=.env.local).");

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db("artVault");

    const duplicated = await db
      .collection("users")
      .aggregate([
        { $group: { _id: { $toLower: "$email" }, total: { $sum: 1 } } },
        { $match: { total: { $gt: 1 } } },
      ])
      .toArray();

    if (duplicated.length > 0) {
      console.error("E-mails duplicados encontrados. Resolva antes de criar o índice:", duplicated);
      process.exitCode = 1;
      return;
    }

    const plan: Array<[string, Record<string, 1 | -1>, { unique?: boolean }]> = [
      ["users", { email: 1 }, { unique: true }],
      ["followed_artists", { user_id: 1, artist_id: 1 }, { unique: true }],
      ["followed_artists", { artist_id: 1 }, {}],
      ["artworks", { artist_id: 1, createdAt: -1, _id: -1 }, {}],
      ["artworks", { createdAt: -1, _id: -1 }, {}],
      ["feedback", { user_id: 1, createdAt: -1 }, {}],
    ];

    for (const [collection, keys, options] of plan) {
      try {
        const name = await db.collection(collection).createIndex(keys, options);
        console.log(`OK  ${collection}: ${name}`);
      } catch (error) {
        console.error(`ERRO ${collection} ${JSON.stringify(keys)}:`, (error as Error).message);
        process.exitCode = 1;
      }
    }
  } finally {
    await client.close();
  }
}

main();