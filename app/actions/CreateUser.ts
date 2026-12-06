"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import z from "zod";
import { getMongoClient } from "@/libs/Database";
import { ROUTES } from "@/libs/route";
import { isPasswordValid } from "@/libs/auth/PasswordRules";

export type SignUpState = {
  errors: Partial<Record<"user" | "email" | "password" | "form", string>>;
  values: { user: string; email: string };
} | null;

const signUpSchema = z.object({
  user: z.string().min(3, "Username must have at least 3 characters.").max(30, "Username is too long (max 30)."),
  email: z.email("Invalid e-mail."),
  password: z.string().refine(isPasswordValid, "Password doesn't meet the requirements."),
});

export async function CreateUser(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const values = {
    user: String(formData.get("user") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
  };
  const password = String(formData.get("password") ?? "");

  const parsed = signUpSchema.safeParse({ ...values, password });
  if (!parsed.success) {
    const errors: NonNullable<SignUpState>["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as "user" | "email" | "password";
      if (!errors[key]) errors[key] = issue.message;
    }
    return { errors, values };
  }

  try {
    const client = await getMongoClient();
    const db = client.db("artVault");

    // Checagem rápida (evita gastar CPU com bcrypt); a defesa real é o índice único
    if (await db.collection("users").findOne({ email: values.email }, { projection: { _id: 1 } })) {
      return { errors: { email: "This e-mail is already registered." }, values };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.collection("users").insertOne({
      username: values.user,
      email: values.email,
      password: hashedPassword,
      createdAt: new Date(),
      artists_following: [],
      complementary_img: [],
      profile_photo: "",
    });
  } catch (error) {
    if ((error as { code?: number })?.code === 11000) {
      return { errors: { email: "This e-mail is already registered." }, values };
    }
    console.error("Erro ao criar usuário:", error);
    return { errors: { form: "Something went wrong. Please try again." }, values };
  }

  (await cookies()).set("emailSignUp", values.email, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 300, // eram 30s
  });

  redirect(ROUTES.login);
}