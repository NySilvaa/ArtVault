const DATA_URI = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

interface ImageResponseOptions {
  visibility?: "public" | "private";
}

export function imageResponse(dataUri: unknown, { visibility = "public" }: ImageResponseOptions = {}): Response {
  const match = typeof dataUri === "string" ? dataUri.match(DATA_URI) : null;
  if (!match) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(Buffer.from(match[2], "base64")), {
    headers: {
      "Content-Type": match[1],
      "X-Content-Type-Options": "nosniff",
      "Cache-Control":
        visibility === "private"
          ? "private, max-age=31536000, immutable"
          : "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}