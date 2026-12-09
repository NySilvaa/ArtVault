import { getMongoClient } from "@/libs/Database";
import { ObjectId, Db } from "mongodb";
import { ObjectType, Field, ID, Resolver, Query, Int, Mutation, Arg } from "type-graphql";
import { getOptionalUserId, getRequiredUserId } from "../auth";
import { graphqlError } from "../errors";

@ObjectType()
export class Painter {
    @Field(() => ID)
    id: string;

    @Field()
    stage_name: string;

    @Field()
    bio: string;

    @Field()
    cover_photo: string;

    @Field()
    artworks: string;

    @Field(() => Int)
    followers: number;
}

@ObjectType()
export class FollowResult {
    @Field()
    following: boolean;
}

@ObjectType()
export class Artwork {
    @Field(() => ID) id: string;
    @Field() title: string;
    @Field({ nullable: true }) image?: string;
    @Field(() => ID) artist_id: string;
    @Field() artist_name: string;
}

@ObjectType()
export class ArtistWithArtworks {
    @Field(() => ID)
    id: string;

    @Field()
    stage_name: string;

    @Field()
    bio: string;

    @Field()
    cover_photo: string;

    @Field(() => [Artwork])
    artworks: Artwork[];
}

const PAINTER_PROJECTION = {
    stage_name: 1,
    bio: 1,
    cover_photo: {
        $cond: [
            { $regexMatch: { input: { $ifNull: ["$cover_photo", ""] }, regex: "^data:" } },
            "__stored__",
            { $ifNull: ["$cover_photo", ""] },
        ],
    },
    artworks: 1,
    followers: 1,
};

const coverUrl = (id: string, stored: unknown) =>
    stored === "__stored__" ? `/api/artists/${id}/cover` : typeof stored === "string" ? stored : "";


const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;
const clampLimit = (n: number) =>
    Math.min(Math.max(Math.floor(n) || DEFAULT_LIMIT, 1), MAX_LIMIT);

function mapPainter(doc: any): Painter {
    const id = doc._id.toString();
    return {
        id,
        stage_name: doc.stage_name ?? "",
        bio: doc.bio ?? "",
        cover_photo: coverUrl(id, doc.cover_photo),
        artworks: doc.artworks || 0,
        followers: Number(doc.followers) || 0,
    };
}

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

@Resolver()
export class PaintersResolver {
   private async attachCounts(db: Db, painters: Painter[]): Promise<Painter[]> {
    if (painters.length === 0) return painters;

    const followerCounts = await db.collection("followed_artists").aggregate([
        { $match: { artist_id: { $in: painters.map((p) => p.id) } } },
        { $group: { _id: "$artist_id", total: { $sum: 1 } } },
    ]).toArray();

    const followersMap = new Map(followerCounts.map((c) => [String(c._id), c.total as number]));

    return painters.map((p) => ({
        ...p,
        followers: Number(p.followers || 0) + (followersMap.get(p.id) ?? 0),
    }))
    }

    private async connectDb(): Promise<Db> {
        const client = await getMongoClient();
        return client.db("artVault");
    }

    private async getFollowedArtistIds(db: Db, userId: string): Promise<ObjectId[]> {
        const followedRecords = await db
            .collection("followed_artists")
            .find({ user_id: userId })
            .project({ artist_id: 1 })
            .toArray();

        return followedRecords
            .map((doc) => doc.artist_id)
            .filter((artistId) => ObjectId.isValid(artistId))
            .map((artistId) => new ObjectId(artistId));
    }

    @Query(() => [Painter])
    async getArtistFollowed(
        @Arg("limit", { defaultValue: 50 }) limit: number
    ): Promise<Painter[]> {
        const userId = await getOptionalUserId();
        if (!userId) return []; 

        try {
            const db = await this.connectDb();
            const artistObjectIds = await this.getFollowedArtistIds(db, userId);

            if (artistObjectIds.length === 0) return [];

            const paintersData = await db
                .collection("artists")
                .find({ _id: { $in: artistObjectIds } })
                .project(PAINTER_PROJECTION)
                .limit(clampLimit(limit))
                .toArray();

            return paintersData.map(mapPainter);
        } catch (error) {
            console.error("Erro ao buscar artistas seguidos:", error);
            throw graphqlError("Erro ao buscar artistas seguidos.", "INTERNAL_SERVER_ERROR", 500);
        }
    }

    @Mutation(() => FollowResult)
    async toggleFollowArtist(@Arg("idArtist") idArtist: string): Promise<FollowResult> {
        const userId = await getRequiredUserId();

        if (!ObjectId.isValid(idArtist)) {
            throw graphqlError("ID de artista inválido.", "BAD_USER_INPUT", 400);
        }

        const db = await this.connectDb();
        const artistObjectId = new ObjectId(idArtist);

        try {
            const artistsCollection = db.collection("artists");
            const artistExists = await artistsCollection.findOne(
                { _id: artistObjectId },
                { projection: { _id: 1 } }
            );

            if (!artistExists) {
                throw graphqlError("Artista não encontrado.", "NOT_FOUND", 404);
            }

            const followCollection = db.collection("followed_artists");
            const existingFollow = await followCollection.findOne({
                user_id: userId,
                artist_id: idArtist,
            });

            if (existingFollow) {
                await followCollection.deleteOne({ _id: existingFollow._id });

                // Decrementa sem deixar ficar negativo caso algum documento antigo esteja zerado
                await artistsCollection.updateOne(
                    { _id: artistObjectId },
                    [
                        {
                            $set: {
                                followers: {
                                    $max: [0, { $subtract: [{ $ifNull: ["$followers", 0] }, 1] }],
                                },
                            },
                        },
                    ]
                );

                return { following: false };
            }

            await followCollection.insertOne({
                user_id: userId,
                artist_id: idArtist,
                savedAt: new Date(),
            });

            await artistsCollection.updateOne(
                { _id: artistObjectId },
                { $inc: { followers: 1 } }
            );

            return { following: true };
        } catch (error) {
            if (error instanceof graphqlError) throw error;

            if ((error as any)?.code === 11000) {
                throw graphqlError("Ação já processada, tente novamente.", "CONFLICT", 409);
            }

            console.error(`Erro ao processar follow/unfollow [Artista: ${idArtist}]:`, error);
            throw graphqlError("Erro ao processar sua solicitação.", "INTERNAL_SERVER_ERROR", 500);
        }
    }

    @Query(() => [Painter])
    async getPaintersData(
        @Arg("limit", () => Int, { defaultValue: DEFAULT_LIMIT }) limit: number,
        @Arg("excludeFollowed", { defaultValue: false }) excludeFollowed: boolean
    ): Promise<Painter[]> {
        try {
            const db = await this.connectDb();

            let filter: Record<string, unknown> = {};
            if (excludeFollowed) {
                const userId = await getOptionalUserId();
                if (userId) {
                    const followedArtistIds = await this.getFollowedArtistIds(db, userId);
                    if (followedArtistIds.length > 0) filter = { _id: { $nin: followedArtistIds } };
                }
            }

            const paintersData = await db
                .collection("artists")
                .find(filter)
                .project(PAINTER_PROJECTION)
                .limit(clampLimit(limit))
                .toArray();

            return paintersData.map(mapPainter);
        } catch (error) {
            console.error("Erro ao buscar todos os artistas:", error);
            throw graphqlError("Erro ao buscar artistas.", "INTERNAL_SERVER_ERROR", 500);
        }
    }

    @Query(() => String, { nullable: true })
    async getArtistNameById(@Arg("artistId") artistId: string): Promise<string | null> {
        if (!ObjectId.isValid(artistId)) {
            throw graphqlError("ID de artista inválido.", "BAD_USER_INPUT", 400);
        }

        try {
            const db = await this.connectDb();
            const artist = await db
                .collection("artists")
                .findOne(
                    { _id: new ObjectId(artistId) },
                    { projection: { stage_name: 1 } }
                );

            if (!artist) {
                throw graphqlError("Artista não encontrado.", "NOT_FOUND", 404);
            }

            return artist.stage_name ?? null;
        } catch (error) {
            if (error instanceof graphqlError) throw error;
            console.error(`Erro ao buscar nome do artista [ID: ${artistId}]:`, error);
            throw graphqlError("Erro ao buscar nome do artista.", "INTERNAL_SERVER_ERROR", 500);
        }
    }

    @Query(() => [Artwork])
    async searchArtworks(
        @Arg("authorSearch", { nullable: true, defaultValue: "" }) authorSearch: string,
        @Arg("artSearch", { nullable: true, defaultValue: "" }) artSearch: string
    ): Promise<Artwork[]> {
        const title = artSearch?.trim().slice(0, 100);
        const author = authorSearch?.trim().slice(0, 100);
        if (!title && !author) return [];

        try {
            const db = await this.connectDb();
            const pipeline: any[] = [];

            if (title) pipeline.push({ $match: { title: { $regex: escapeRegex(title), $options: "i" } } });

            pipeline.push(
                { $lookup: { from: "artists", localField: "artist_id", foreignField: "_id", as: "artist" } },
                { $unwind: "$artist" }
            );

            if (author) {
                pipeline.push({ $match: { "artist.stage_name": { $regex: escapeRegex(author), $options: "i" } } });
            }

            pipeline.push(
                { $limit: 20 },
                { $project: { title: 1, "artist._id": 1, "artist.stage_name": 1 } } // sem o base64
            );

            const results = await db.collection("artworks").aggregate(pipeline).toArray();

            return results.map((doc) => ({
                id: doc._id.toString(),
                title: doc.title,
                artist_id: doc.artist._id.toString(),
                artist_name: doc.artist.stage_name,
            }));
        } catch (error) {
            console.error("Erro ao buscar obras:", error);
            throw graphqlError("Erro ao buscar obras.", "INTERNAL_SERVER_ERROR", 500);
        }
    }

    @Query(() => ArtistWithArtworks)
    async getArtistWithArtworks(@Arg("artistId") artistId: string): Promise<ArtistWithArtworks> {
        if (!ObjectId.isValid(artistId)) {
            throw graphqlError("ID de artista inválido.", "BAD_USER_INPUT", 400);
        }

        try {
            const db = await this.connectDb();
            const artist = await db.collection("artists").findOne({ _id: new ObjectId(artistId) }, { projection: PAINTER_PROJECTION });

            if (!artist) {
                throw graphqlError("Artista não encontrado.", "NOT_FOUND", 404);
            }

          const artworks = await db
            .collection("artworks")
            .find({ artist_id: new ObjectId(artistId) })
            .project({ title: 1 })
            .sort({ createdAt: -1 })
            .limit(60)
            .toArray();

            return {
                id: artist._id.toString(),
                stage_name: artist.stage_name ?? "",
                bio: artist.bio ?? "",
                cover_photo: coverUrl(artistId, artist.cover_photo),
                artworks: artworks.map((art) => ({
                    id: art._id.toString(),
                    title: art.title,
                    image: `/api/artworks/${art._id.toString()}/image`,
                    artist_id: artistId,
                    artist_name: artist.stage_name,
                })),
            };
        } catch (error) {
            if (error instanceof graphqlError) throw error;
            console.error("Erro ao buscar artista com obras:", error);
            throw graphqlError("Erro ao buscar dados do artista.", "INTERNAL_SERVER_ERROR", 500);
        }
    }
}