"use server";

import { revalidatePath } from "next/cache";
import { graphqlRequest } from "../api/graphql/client";

interface PainterSummary {
  id: string;
  stage_name: string;
  bio?: string;
  cover_photo: string;
  artworks: number;
  followers: number;
}

interface ArtworksSummary{
   id: string;
   title: string;
  image?: string;
   artist_id: string;
}

// ---------- Seguir / deixar de seguir ----------
export async function toggleFollowArtist(idArtist: string) {
  const result = await graphqlRequest<{ toggleFollowArtist: { following: boolean } }>(
    `
      mutation ToggleFollowArtist($idArtist: String!) {
        toggleFollowArtist(idArtist: $idArtist) {
          following
        }
      }
    `,
    { idArtist },
    { requireAuth: true }
  );

  if (!result.success) {
    return { success: false as const, following: null, message: result.error };
  }

  // Refaz as listas "seguindo" e "sugeridos" na tela, sem recarregar a página
  revalidatePath("/Account", "layout");
  revalidatePath("/painters");

  const { following } = result.data.toggleFollowArtist;

  return {
    success: true as const,
    following,
    message: following ? "You are now following this artist." : "You unfollowed this artist.",
  };
}

// ---------- Artistas que o usuário já segue ----------
export async function getPaintersFollowed() {
  const result = await graphqlRequest<{ getArtistFollowed: PainterSummary[] }>(
    `
      query {
        getArtistFollowed {
          id
          stage_name
          cover_photo
          artworks
          followers
        }
      }
    `,
    {}
  );

  if (!result.success) {
    console.error("Erro ao buscar artistas seguidos:", result.error);
    return { data: [] as PainterSummary[], error: result.error };
  }

  return { data: result.data.getArtistFollowed, error: null };
}

// ---------- Sugeridos: todos, EXCETO os que o usuário já segue ----------
export async function getPaintersAll() {
  const result = await graphqlRequest<{ getPaintersData: PainterSummary[] }>(
    `
      query {
        getPaintersData(excludeFollowed: true) {
          id
          stage_name
          bio
          cover_photo
          artworks
          followers
        }
      }
    `,
    {}
  );

  if (!result.success) {
    console.error("Erro ao buscar artistas:", result.error);
    return { data: [] as PainterSummary[], error: result.error };
  }

  return { data: result.data.getPaintersData, error: null };
}

export async function getArtworksAll() {
  const result = await graphqlRequest<{ getArtworks: ArtworksSummary[] }>(
    `
      query {
        getArtworks(excludeFollowed: true) {
           id,
           title,
          image,
          artist_id,
        }
      }
    `,
    {}
  );

  if (!result.success) {
    console.error("Erro ao buscar artistas:", result.error);
    return { data: [] as ArtworksSummary[], error: result.error };
  }

  return { data: result.data.getArtworks, error: null };
}

// ---------- Página pública /painters: todos, inclusive os seguidos ----------
export async function getPublicPainters() {
  const result = await graphqlRequest<{ getPaintersData: PainterSummary[] }>(
    `
      query {
        getPaintersData(excludeFollowed: false) {
          id
          stage_name
          bio
          cover_photo
          artworks
          followers
        }
      }
    `,
    {}
  );

  if (!result.success) {
    console.error("Erro ao buscar artistas:", result.error);
    return { data: [] as PainterSummary[], error: result.error };
  }

  return { data: result.data.getPaintersData, error: null };
}