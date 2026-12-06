"use server";

import { graphqlRequest } from "../api/graphql/client";
import type { ArtistWithArtworks, ArtworkResult } from "@/app/actions/types/artists";

export async function searchArtworksAction(
  authorSearch: string,
  artSearch: string
): Promise<{ data: ArtworkResult[]; error: string | null }> {
  const result = await graphqlRequest<{ searchArtworks: ArtworkResult[] }>(
    `
      query SearchArtworks($authorSearch: String, $artSearch: String) {
        searchArtworks(authorSearch: $authorSearch, artSearch: $artSearch) {
          id
          title
          artist_id
          artist_name
        }
      }
    `,
    { authorSearch, artSearch }
  );

  if (!result.success) {
    console.error("Erro na busca de obras:", result.error);
    return { data: [], error: result.error };
  }

  return { data: result.data.searchArtworks, error: null };
}

export async function getArtistWithArtworksAction(artistId: string): Promise<ArtistWithArtworks | null> {
  const result = await graphqlRequest<{ getArtistWithArtworks: ArtistWithArtworks }>(
    `
      query GetArtistWithArtworks($artistId: String!) {
        getArtistWithArtworks(artistId: $artistId) {
          id
          stage_name
          bio
          cover_photo
          artworks {
            id
            title
            image
          }
        }
      }
    `,
    { artistId }
  );

  if (!result.success) {
    console.error("Erro ao buscar artista:", result.error);
    return null;
  }

  return result.data.getArtistWithArtworks;
}

// Artista que abre a página: o que tem mais obras cadastradas
export async function getFeaturedArtistAction(): Promise<ArtistWithArtworks | null> {
  const list = await graphqlRequest<{ getPaintersData: Array<{ id: string; artworks: number }> }>(
    `query { getPaintersData(limit: 100) { id artworks } }`,
    {}
  );

  if (!list.success) return null;

  const featured = [...list.data.getPaintersData].sort((a, b) => b.artworks - a.artworks)[0];
  if (!featured || featured.artworks === 0) return null;

  return getArtistWithArtworksAction(featured.id);
}