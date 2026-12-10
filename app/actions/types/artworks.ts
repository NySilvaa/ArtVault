export interface GalleryArtwork {
  id: string;
  title: string;
  image: string;
  artist_id: string;
  artist_name: string;
  year?: number | null;
  dateLabel?: string | null;
  medium?: string | null;
  description?: string | null;
  tags: string[];
  width?: number | null;
  height?: number | null;
}

export interface GalleryArtworksPage {
  items: GalleryArtwork[];
  total: number;
  hasMore: boolean;
}

export interface ArtworkItems {
  id: string;
  title: string;
  image: string;
  medium?: string;
  year?: number;
  description?: string;
  artist_id?: string;
}