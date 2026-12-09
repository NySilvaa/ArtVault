export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { getMongoClient } = await import("@/libs/Database");
  await getMongoClient().catch((error) => {
    console.error("Pré-conexão com o MongoDB falhou:", (error as Error).message);
  });
}