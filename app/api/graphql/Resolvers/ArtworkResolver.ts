import { ObjectType, Field, ID, Int, Resolver, Query, Arg } from "type-graphql";
import { GraphQLError } from "graphql";
import { ObjectId } from "mongodb";
import { getMongoClient } from "@/libs/Database";
import { graphqlError } from "../errors";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 48;
const MAX_OFFSET = 10_000;

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

@ObjectType()
export class GalleryArtwork {
    @Field(() => ID) id: string;
    @Field() title: string;
    @Field() image: string; // URL curta da rota /api/artworks/:id/image
    @Field(() => ID) artist_id: string;
    @Field() artist_name: string;
    @Field(() => Int, { nullable: true }) year?: number;
    @Field({ nullable: true }) dateLabel?: string;
    @Field({ nullable: true }) medium?: string;
    @Field({ nullable: true }) description?: string;
    @Field(() => [String]) tags: string[];
    @Field(() => Int, { nullable: true }) width?: number;
    @Field(() => Int, { nullable: true }) height?: number;
}

@ObjectType()
export class GalleryArtworksPage {
    @Field(() => [GalleryArtwork]) items: GalleryArtwork[];
    @Field(() => Int) total: number;
    @Field() hasMore: boolean;
}

// Nunca traz o campo "image" (base64) do banco
const LIST_PROJECTION = {
    title: 1, artist_id: 1, year: 1, dateLabel: 1, medium: 1, description: 1, tags: 1, width: 1, height: 1,
};

function mapArtwork(doc: any, artistName: string): GalleryArtwork {
    const id = doc._id.toString();
    return {
        id,
        title: doc.title ?? "",
        image: `/api/artworks/${id}/image`,
        artist_id: String(doc.artist_id ?? ""),
        artist_name: artistName,
        year: typeof doc.year === "number" ? doc.year : undefined,
        dateLabel: doc.dateLabel || undefined,
        medium: doc.medium || undefined,
        description: doc.description || undefined,
        tags: Array.isArray(doc.tags) ? doc.tags : [],
        width: typeof doc.width === "number" ? doc.width : undefined,
        height: typeof doc.height === "number" ? doc.height : undefined,
    };
}

@Resolver()
export class ArtworksResolver {
    @Query(() => GalleryArtworksPage)
    async getArtworks(
        @Arg("artistId", { nullable: true }) artistId?: string,
        @Arg("search", { nullable: true }) search?: string,
        @Arg("limit", () => Int, { nullable: true }) limit?: number,
        @Arg("offset", () => Int, { nullable: true }) offset?: number
    ): Promise<GalleryArtworksPage> {
        const take = Math.min(Math.max(Math.floor(limit ?? DEFAULT_LIMIT), 1), MAX_LIMIT);
        const skip = Math.min(Math.max(Math.floor(offset ?? 0), 0), MAX_OFFSET);

        const filter: Record<string, unknown> = {};

        if (artistId) {
            if (!ObjectId.isValid(artistId)) throw graphqlError("Invalid artist id.", "BAD_USER_INPUT", 400);
            filter.artist_id = new ObjectId(artistId);
        }

        const cleanSearch = search?.trim().slice(0, 100);
        if (cleanSearch) filter.title = { $regex: escapeRegex(cleanSearch), $options: "i" };

        try {
            const client = await getMongoClient();
            const db = client.db("artVault");
            const artworks = db.collection("artworks");

            const [docs, total] = await Promise.all([
                artworks
                    .find(filter)
                    .project(LIST_PROJECTION)
                    .sort({ createdAt: -1, _id: -1 }) // a ordem que o script de inclusão definiu
                    .skip(skip)
                    .limit(take)
                    .toArray(),
                artworks.countDocuments(filter),
            ]);

            // Nome dos artistas: uma consulta só, sem trazer a foto (cover_photo) deles
            const artistIds = [...new Set(docs.map((doc) => String(doc.artist_id)))]
                .filter((id) => ObjectId.isValid(id))
                .map((id) => new ObjectId(id));

            const artists = artistIds.length
                ? await db.collection("artists").find({ _id: { $in: artistIds } }).project({ stage_name: 1 }).toArray()
                : [];
            const names = new Map(artists.map((artist) => [artist._id.toString(), String(artist.stage_name ?? "")]));

            return {
                items: docs.map((doc) => mapArtwork(doc, names.get(String(doc.artist_id)) ?? "")),
                total,
                hasMore: skip + docs.length < total,
            };
        } catch (error) {
            if (error instanceof GraphQLError) throw error;
            console.error("Erro ao buscar obras:", error);
            throw graphqlError("Could not load the artworks.", "INTERNAL_SERVER_ERROR", 500);
        }
    }
}