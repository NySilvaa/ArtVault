export interface ArtworkResult {
  id: string;
  title: string;
  artist_id: string;
  artist_name: string;
}

export interface ArtistArtwork {
  id: string;
  title: string;
  image: string;
}

export interface ArtistWithArtworks {
  id: string;
  stage_name: string;
  bio: string;
  cover_photo: string;
  artworks: ArtistArtwork[];
}