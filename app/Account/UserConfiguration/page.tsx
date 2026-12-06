import ConfigurationForm from "@/components/ConfigurationComponent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Art Vault - Art Gallery | Configuration",
  description: "Config Your Account Now",
  robots: { index: false, follow: false },
};

export default function UserConfigurationPage() {
  return <ConfigurationForm />;
}