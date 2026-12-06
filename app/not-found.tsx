import type { Metadata } from "next";
import NotFoundComponent from "@/components/NotFoundComponent";

export const metadata: Metadata = {
  title: "Page Not Found - Art Vault - Your Art Gallery",
  description: "This path does not exist. Go back to our home.",
};

export default function NotFoundPage() {
  return <NotFoundComponent />;
}