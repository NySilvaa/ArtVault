"use server";

import { redirect } from "next/navigation";
import { graphqlRequest } from "../api/graphql/client";
import { createUserSession } from "./session";
import { ROUTES } from "@/libs/route";

const LOGIN_MUTATION = `
  mutation LoginUsuario($email: String!, $password: String!) {
    checkUserLogin(email: $email, password: $password) {
      id
      email
      username
    }
  }
`;

export async function checkUser(prevState: unknown, formData: FormData) {
  const email = String(formData.get("user") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please fill in all fields.", email };
  }

  const result = await graphqlRequest<{ checkUserLogin: { id: string; email: string; username: string } }>(
    LOGIN_MUTATION,
    { email, password }
  );

  if (!result.success) {
    return { error: result.error, email };
  }

  const user = result.data.checkUserLogin;
  if (!user) {
    return { error: "Something went wrong. Please try again.", email };
  }

  try {
    await createUserSession({ id: user.id, email: user.email });
  } catch (error) {
    console.error("Erro ao criar a sessão:", error);
    return { error: "We couldn't start your session. Please try again.", email };
  }

  redirect(ROUTES.account); // fora do try/catch, como antes
}