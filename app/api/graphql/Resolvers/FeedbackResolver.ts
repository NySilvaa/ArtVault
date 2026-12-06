import { Resolver, Mutation, Arg, Int } from "type-graphql";
import { GraphQLError } from "graphql";
import { ObjectId } from "mongodb";
import { getMongoClient } from "@/libs/Database";
import { getRequiredUserId } from "../auth";
import { graphqlError } from "../errors";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_FEEDBACKS_PER_DAY = 3;

@Resolver()
export class FeedbackResolver {
    @Mutation(() => Boolean)
    async submitFeedback(
        @Arg("rating", () => Int) rating: number,
        @Arg("message", { nullable: true }) message?: string
    ): Promise<boolean> {
        const userId = await getRequiredUserId();

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            throw graphqlError("Choose a rating from 1 to 5 stars.", "BAD_USER_INPUT", 400);
        }

        const cleanMessage = (message ?? "").trim();
        if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
            throw graphqlError(`Your message is too long (max ${MAX_MESSAGE_LENGTH} characters).`, "BAD_USER_INPUT", 400);
        }

        try {
            const client = await getMongoClient();
            const feedback = client.db("artVault").collection("feedback");

            const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
            const recent = await feedback.countDocuments({
                user_id: new ObjectId(userId),
                createdAt: { $gte: since },
            });

            if (recent >= MAX_FEEDBACKS_PER_DAY) {
                throw graphqlError("Thanks for all the feedback! Please try again tomorrow.", "RATE_LIMITED", 429);
            }

            await feedback.insertOne({
                user_id: new ObjectId(userId),
                rating,
                message: cleanMessage,
                createdAt: new Date(),
            });

            return true;
        } catch (error) {
            if (error instanceof GraphQLError) throw error;
            console.error("Erro ao salvar avaliação:", error);
            throw graphqlError("Could not send your feedback.", "INTERNAL_SERVER_ERROR", 500);
        }
    }
}