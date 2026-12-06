import type { Metadata } from "next";
import AccountConfig from "@/components/AccountComponents/AccountConfig";
import { graphqlRequest } from "../api/graphql/client";

export const metadata: Metadata = {
  title: "Art Vault - Art Gallery | Account Page",
  description: "Your Art Vault account.",
};

export default async function AccountPage() {
  const response = await graphqlRequest<{ getDataUser: { username: string } }>(
    `query { getDataUser { username } }`,
    {},
    { requireAuth: true }
  );

  if (!response.success || !response.data?.getDataUser) {
    console.error(
      "Erro ao buscar dados do usuário:",
      response.success ? "empty response" : response.error
    );

    return (
      <p role="alert" className="p-4 text-red-700">
        We couldn&apos;t load your account right now. Please refresh the page.
      </p>
    );
  }

  return <AccountConfig user={response.data.getDataUser} />;
}