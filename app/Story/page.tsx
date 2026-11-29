// IMPORTAÇÕES DO NEXT
import { Metadata } from "next";

// COMPONENTES
import StoryViewer from "../../components/StoryViewerComponent";

export const metadata: Metadata = {
  title: "Art Vault - Art Gallery | Story",
  description: "Walk Through the Story Behind Our Main Artwork",
};

export default function StoryPage(){
    return <StoryViewer />;
}