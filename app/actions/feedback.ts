"use server";

import { graphqlRequest } from "../api/graphql/client";

export async function submitFeedbackAction(input: { rating: number; message?: string }) {
  const result = await graphqlRequest<{ submitFeedback: boolean }>(
    `
      mutation SubmitFeedback($rating: Int!, $message: String) {
        submitFeedback(rating: $rating, message: $message)
      }
    `,
    input,
    { requireAuth: true }
  );

  if (!result.success) {
    return { success: false as const, error: result.error };
  }

  return { success: true as const };
}