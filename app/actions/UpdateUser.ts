"use server";

import { revalidatePath } from "next/cache";
import { graphqlRequest } from "../api/graphql/client";

interface UpdateUserResult {
  updateUser: { id: string; username: string };
}

interface UpdateUserPhotosResult {
  updateUserPhotos: { id: string };
}

interface GetDataUserResult {
  getDataUser: {
    id: string;
    username: string;
    biography?: string;
    profile_photo?: string;
    complementary_img?: string[];
  };
}

export async function updateAccountConfig(data: {
  username?: string;
  email?: string;
  biography?: string;
  currentPassword?: string;
}) {
  const result = await graphqlRequest<UpdateUserResult>(
    `
      mutation UpdateUser($username: String, $email: String, $biography: String, $currentPassword: String) {
        updateUser(username: $username, email: $email, biography: $biography, currentPassword: $currentPassword) {
          id
          username
        }
      }
    `,
    data,
    { requireAuth: true }
  );

  if (!result.success) {
    return { success: false, error: result.error };
  }

  revalidatePath("/Account", "layout");
  return { success: true, data: result.data.updateUser };
}

export async function updateUserPhotosAction(input: {
  profilePhoto?: string;
  secondPhoto?: string;
  thirdPhoto?: string;
}) {
  const result = await graphqlRequest<UpdateUserPhotosResult>(
    `
      mutation UpdateUserPhotos($profilePhoto: String, $secondPhoto: String, $thirdPhoto: String) {
        updateUserPhotos(profilePhoto: $profilePhoto, secondPhoto: $secondPhoto, thirdPhoto: $thirdPhoto) {
          id
        }
      }
    `,
    input,
    { requireAuth: true }
  );

  if (!result.success) {
    return { success: false as const, error: result.error };
  }

  revalidatePath("/Account", "layout");
  return { success: true as const };
}

export async function getDataUser() {
  const result = await graphqlRequest<GetDataUserResult>(
    `
      query {
        getDataUser {
          id
          username
          biography
          profile_photo
          complementary_img
        }
      }
    `,
    {},
    { requireAuth: true }
  );

  if (!result.success) {
    console.error("Erro ao buscar dados do usuário:", result.error);
    return null;
  }

  return result.data.getDataUser;
}