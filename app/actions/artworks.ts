"use server";

import { graphqlRequest } from "../api/graphql/client";
import type { GalleryArtworksPage } from "./types/artworks";

interface GetArtworksParams {
  artistId?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export async function getArtworksAction(params: GetArtworksParams = {}) {
  const result = await graphqlRequest<{ getArtworks: GalleryArtworksPage }>(
    `
      query GetArtworks($artistId: String, $search: String, $limit: Int, $offset: Int) {
        getArtworks(artistId: $artistId, search: $search, limit: $limit, offset: $offset) {
          total
          hasMore
          items {
            id
            title
            image
            artist_id
            artist_name
            year
            dateLabel
            medium
            description
            tags
            width
            height
          }
        }
      }
    `,
    { ...params }
  );

  if (!result.success) {
    console.error("Erro ao buscar obras:", result.error);
    return { success: false as const, error: result.error };
  }

  return { success: true as const, data: result.data.getArtworks };
}