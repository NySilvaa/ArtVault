import "reflect-metadata";
import path from "path";
import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginLandingPageDisabled } from "@apollo/server/plugin/disabled";
import { startServerAndCreateNextHandler } from "@as-integrations/next";
import { buildSchema } from "type-graphql";
import type { NextRequest } from "next/server";

import { UserResolver } from "@/app/api/graphql/Resolvers/UserResolver";
import { PaintersResolver } from "./Resolvers/PaintersResolver";
import { PasswordResetResolver } from "./Resolvers/ResetPwResolver";
import { FeedbackResolver } from "./Resolvers/FeedbackResolver";
import { ArtworksResolver } from "./Resolvers/ArtworkResolver";

const isProduction = process.env.NODE_ENV === "production";
const MAX_BODY_BYTES = 6 * 1024 * 1024;

const serverPromise = (async () => {
  const schema = await buildSchema({
    resolvers: [UserResolver, PaintersResolver, PasswordResetResolver, FeedbackResolver, ArtworksResolver],
    validate: false,
    emitSchemaFile: isProduction ? false : path.resolve(__dirname, "schemas/SchemaGraphQl.gql"),
  });

  return new ApolloServer({
    schema,
    introspection: !isProduction,
    plugins: isProduction ? [ApolloServerPluginLandingPageDisabled()] : [],
  });
})();

const handlerPromise = serverPromise.then((server) =>
  startServerAndCreateNextHandler<NextRequest>(server)
);

export async function GET(request: NextRequest) {
  if (isProduction) {
    return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST" } });
  }
  const handler = await handlerPromise;
  return handler(request);
}

export async function POST(request: NextRequest) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return new Response("Payload too large", { status: 413 });
  }
  const handler = await handlerPromise;
  return handler(request);
}