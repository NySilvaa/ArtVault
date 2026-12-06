import { ObjectType, Field, ID, Resolver, Mutation, Arg, Query } from "type-graphql";
import { GraphQLError } from "graphql";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import { getMongoClient } from "@/libs/Database";
import { checkLoginRateLimit, clearLoginRateLimit, recordFailedLogin } from "../../rateLimitingLogin";
import { getRequiredUserId } from "../auth";
import { graphqlError } from "../errors";
import { createHash } from "crypto";

@ObjectType()
export class User {
    @Field(() => ID)
    id: string;

    @Field()
    username: string;

    @Field()
    email: string;

    @Field({ nullable: true })
    biography?: string;

    @Field({ nullable: true })
    profile_photo?: string;

    @Field(() => [String], { nullable: true })
    complementary_img?: string[];
}

const MAX_BASE64_SIZE_BYTES = 2 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_CHANGE_SCOPE = "email_change";

const IMAGE_SIGNATURES: Record<string, string> = {
    "image/jpeg": "/9j/",
    "image/png": "iVBORw0KGgo",
    "image/webp": "UklGR",
};

const photoUrl = (stored: unknown, slot: "profile" | "second" | "third"): string | undefined =>
    typeof stored === "string" && stored
        ? `/api/me/photos/${slot}?v=${createHash("sha1").update(stored).digest("hex").slice(0, 10)}`
        : undefined;

function isValidBase64Image(value: string): boolean {
    const match = value.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
    if (!match) return false;

    const [, mimeType, base64Data] = match;
    if (!base64Data.startsWith(IMAGE_SIGNATURES[mimeType])) return false;

    return (base64Data.length * 3) / 4 <= MAX_BASE64_SIZE_BYTES;
}

// Hash descartável, calculado uma vez: serve para gastar o mesmo tempo
// quando o e-mail não existe (evita descobrir contas pelo tempo de resposta)
let dummyHash: string | undefined;
const getDummyHash = async () => (dummyHash ??= await bcrypt.hash("not-a-real-password", 10));

@Resolver()
export class UserResolver {
    // (a mutation createUser foi removida: o cadastro usa a Server Action)

    @Mutation(() => User)
    async checkUserLogin(
        @Arg("email") email: string,
        @Arg("password") password: string
    ): Promise<User> {
        const remaining = await checkLoginRateLimit(email);

        try {
            const client = await getMongoClient();
            const db = client.db("artVault");
            const user = await db.collection("users").findOne({ email: email.trim().toLowerCase() });

            const invalidCredentialsMsg = `Incorrect e-mail or password. Attempts left: ${remaining}`;

            if (!user) {
                await bcrypt.compare(password, await getDummyHash());
                await recordFailedLogin(email);
                throw graphqlError(invalidCredentialsMsg, "BAD_USER_INPUT", 401);
            }

            const passwordMatches =
                typeof user.password === "string" && (await bcrypt.compare(password, user.password));

            if (!passwordMatches) {
                await recordFailedLogin(email);
                throw graphqlError(invalidCredentialsMsg, "BAD_USER_INPUT", 401);
            }

            await clearLoginRateLimit(email);

            return {
                id: user._id.toString(),
                username: user.username,
                email: user.email,
            };
        } catch (error) {
            if (error instanceof GraphQLError) throw error;

            console.error("Erro ao validar login:", error);
            throw graphqlError("Internal server error.", "INTERNAL_SERVER_ERROR", 500);
        }
    }

    @Query(() => User)
    async getDataUser(): Promise<User> {
        const userId = await getRequiredUserId();

        try {
            const client = await getMongoClient();
            const db = client.db("artVault");
            const user = await db.collection("users").findOne({ _id: new ObjectId(userId) });

            if (!user) throw graphqlError("User not found.", "NOT_FOUND", 404);

            const [second, third] = Array.isArray(user.complementary_img) ? user.complementary_img : [];

            return {
                id: user._id.toString(),
                username: user.username,
                email: user.email,
                biography: user.biography || "",
                profile_photo: photoUrl(user.profile_photo, "profile"),
                complementary_img: [photoUrl(second, "second") ?? "", photoUrl(third, "third") ?? ""],
            };
        } catch (error) {
            if (error instanceof GraphQLError) throw error;

            console.error("Erro ao buscar dados do usuário:", error);
            throw graphqlError("Internal server error.", "INTERNAL_SERVER_ERROR", 500);
        }
    }

    @Mutation(() => User)
    async updateUser(
        @Arg("username", { nullable: true }) username?: string,
        @Arg("email", { nullable: true }) email?: string,
        @Arg("biography", { nullable: true }) biography?: string,
        @Arg("currentPassword", { nullable: true }) currentPassword?: string
    ): Promise<User> {
        const userId = await getRequiredUserId();
        const updateData: Record<string, string> = {};

        const cleanUsername = username?.trim();
        if (cleanUsername) {
            if (cleanUsername.length < 3 || cleanUsername.length > 30) {
                throw graphqlError("Username must have between 3 and 30 characters.", "BAD_USER_INPUT", 400);
            }
            updateData.username = cleanUsername;
        }

        const cleanEmail = email?.trim().toLowerCase();
        if (cleanEmail && (cleanEmail.length > 254 || !EMAIL_REGEX.test(cleanEmail))) {
            throw graphqlError("Invalid e-mail.", "BAD_USER_INPUT", 400);
        }

        if (biography !== undefined) {
            const cleanBio = biography.trim();
            if (cleanBio.length > 500) {
                throw graphqlError("Biography is too long (max 500 characters).", "BAD_USER_INPUT", 400);
            }
            updateData.biography = cleanBio;
        }

        try {
            const client = await getMongoClient();
            const db = client.db("artVault");
            const users = db.collection("users");

            // Trocar o e-mail exige a senha atual
            if (cleanEmail) {
                const current = await users.findOne(
                    { _id: new ObjectId(userId) },
                    { projection: { email: 1, password: 1 } }
                );
                if (!current) throw graphqlError("User not found.", "NOT_FOUND", 404);

                if (cleanEmail !== current.email) {
                    if (!currentPassword) {
                        throw graphqlError("Enter your current password to change your e-mail.", "BAD_USER_INPUT", 400);
                    }

                    // Limite próprio: não dá para adivinhar a senha por aqui com uma sessão roubada
                    await checkLoginRateLimit(userId, EMAIL_CHANGE_SCOPE);

                    const matches =
                        typeof current.password === "string" && (await bcrypt.compare(currentPassword, current.password));

                    if (!matches) {
                        await recordFailedLogin(userId, EMAIL_CHANGE_SCOPE);
                        throw graphqlError("Current password is incorrect.", "BAD_USER_INPUT", 401);
                    }

                    await clearLoginRateLimit(userId, EMAIL_CHANGE_SCOPE);
                    updateData.email = cleanEmail;
                }
            }

            if (Object.keys(updateData).length === 0) {
                throw graphqlError("Nothing to update.", "BAD_USER_INPUT", 400);
            }

            const result = await users.findOneAndUpdate(
                { _id: new ObjectId(userId) },
                { $set: updateData },
                { returnDocument: "after" }
            );

            if (!result) throw graphqlError("User not found.", "NOT_FOUND", 404);

            return {
                id: result._id.toString(),
                username: result.username,
                email: result.email,
                biography: result.biography || "",
            };
        } catch (error) {
            if (error instanceof GraphQLError) throw error;

            // o índice único em users.email rejeita e-mail repetido
            if ((error as { code?: number })?.code === 11000) {
                throw graphqlError("This e-mail is already in use.", "BAD_USER_INPUT", 409);
            }

            console.error("Erro ao atualizar perfil:", error);
            throw graphqlError("Could not update your details.", "INTERNAL_SERVER_ERROR", 500);
        }
    }

    @Mutation(() => User)
    async updateUserPhotos(
        @Arg("profilePhoto", { nullable: true }) profilePhoto?: string,
        @Arg("secondPhoto", { nullable: true }) secondPhoto?: string,
        @Arg("thirdPhoto", { nullable: true }) thirdPhoto?: string
    ): Promise<User> {
        const userId = await getRequiredUserId();

        const provided = [profilePhoto, secondPhoto, thirdPhoto].filter((p): p is string => Boolean(p));
        if (provided.length === 0) {
            throw graphqlError("No photo was sent.", "BAD_USER_INPUT", 400);
        }
        if (provided.some((img) => !isValidBase64Image(img))) {
            throw graphqlError("One or more images are invalid or too large.", "BAD_USER_INPUT", 400);
        }

        try {
            const client = await getMongoClient();
            const db = client.db("artVault");

            const current = await db
                .collection("users")
                .findOne({ _id: new ObjectId(userId) }, { projection: { complementary_img: 1 } });

            if (!current) throw graphqlError("User not found.", "NOT_FOUND", 404);

            // Só altera o que veio; o resto é preservado
            const existing: string[] = Array.isArray(current.complementary_img) ? current.complementary_img : [];
            const toSet: Record<string, unknown> = {};

            if (profilePhoto) toSet.profile_photo = profilePhoto;
            
            if (secondPhoto || thirdPhoto) {
                toSet.complementary_img = [secondPhoto ?? existing[0] ?? "", thirdPhoto ?? existing[1] ?? ""];
            }

            const result = await db.collection("users").findOneAndUpdate(
                { _id: new ObjectId(userId) },
                { $set: toSet },
                { returnDocument: "after" }
            );

            if (!result) throw graphqlError("User not found.", "NOT_FOUND", 404);

            return {
                id: result._id.toString(),
                username: result.username,
                email: result.email,
                biography: result.biography || "",
                profile_photo: result.profile_photo,
                complementary_img: result.complementary_img || [],
            };
        } catch (error) {
            if (error instanceof GraphQLError) throw error;
            console.error("Erro ao atualizar fotos:", error);
            throw graphqlError("Could not update your photos.", "INTERNAL_SERVER_ERROR", 500);
        }
    }
}