import PaintingsComponent from "@/components/PaintingComponents/PaintingComponent";
import { getFeaturedArtistAction } from "@/app/actions/artworkSearch";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Art Vault - Art Gallery | Paintings",
  description: "The Best Paintings of the World",
};

export default async function PaintingsPage() {
  const initialArtist = await getFeaturedArtistAction();
  
  return <PaintingsComponent initialArtist={initialArtist} />;
}