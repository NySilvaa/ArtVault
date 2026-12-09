import "server-only";
import { cookies } from "next/headers";

const DEFAULT_TIMEOUT_MS = process.env.NODE_ENV === "production" ? 15_000 : 60_000;

type GraphQLResult<T> = { success: true; data: T } | { success: false; error: string };

interface RequestOptions {
  requireAuth?: boolean;
  timeoutMs?: number;
}

interface GraphQLResponseBody {
  data?: unknown;
  errors?: Array<{ message: string; extensions?: { code?: string; userMessage?: string } }>;
}

export async function graphqlRequest<T>(
  query: string,
  variables: Record<string, unknown>,
  options: RequestOptions = {}
): Promise<GraphQLResult<T>> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (options.requireAuth && !token) {
    return { success: false, error: "You need to be signed in." };
  }

  const endpoint = process.env.GRAPHQL_ENDPOINT;
  if (!endpoint) {
    console.error("GRAPHQL_ENDPOINT não configurada!");
    return { success: false, error: "Server configuration error." };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: token ? `token=${token}` : "" },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
      signal: controller.signal,
    });

    // Lê o corpo mesmo com status 4xx/5xx: erros de negócio (401, 429...) trazem a mensagem certa
    let json: GraphQLResponseBody | null = null;
    try {
      json = await response.json();
    } catch {
      // corpo não era JSON (ex.: página de erro em HTML)
    }

    const gqlError = json?.errors?.[0];
    if (gqlError) {
      if (response.status >= 500) console.error("Erro do GraphQL:", gqlError);
      return { success: false, error: gqlError.extensions?.userMessage || gqlError.message };
    }

    if (!response.ok) {
      console.error("GraphQL respondeu com status:", response.status, "em", endpoint);
      return { success: false, error: "We couldn't reach the server. Please try again in a moment." };
    }

    return { success: true, data: json?.data as T };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("Timeout na chamada ao GraphQL em", endpoint);
      return { success: false, error: "The server took too long to respond. Please try again." };
    }
    console.error("Falha na requisição GraphQL:", error);
    return { success: false, error: "We couldn't reach the server. Please try again in a moment." };
  } finally {
    clearTimeout(timeoutId);
  }
}