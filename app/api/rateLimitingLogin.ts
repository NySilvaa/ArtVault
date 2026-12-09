import { Redis } from "@upstash/redis";
import { GraphQLError } from "graphql";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 15 * 60;

function rateLimitKey(identifier: string, scope: string): string {
  return `${scope}_attempts:${identifier.trim().toLowerCase()}`;
}

function rateLimitError(message: string) {
  return new GraphQLError(message, {
    extensions: { code: "RATE_LIMITED", http: { status: 429 }, userMessage: message },
  });
}

// Consulta se está bloqueado; NÃO consome tentativa.
export async function checkLoginRateLimit(identifier: string, scope = "login"): Promise<number> {
  const key = rateLimitKey(identifier, scope);

  let attempts: number;
  try {
    attempts = (await redis.get<number>(key)) ?? 0;
  } catch (error) {
    console.error("Erro ao consultar rate limit no Redis:", error);
    return MAX_ATTEMPTS; // falha "aberta": sem Redis, não trava o usuário
  }

  if (attempts >= MAX_ATTEMPTS) {
    const ttl = await redis.ttl(key).catch(() => WINDOW_SECONDS);
    const minutes = Math.max(1, Math.ceil(ttl / 60));
    throw rateLimitError(`Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`);
  }

  return MAX_ATTEMPTS - attempts;
}

// Chamar SOMENTE quando a senha/credencial estiver errada.
export async function recordFailedLogin(identifier: string, scope = "login"): Promise<void> {
  const key = rateLimitKey(identifier, scope);
  try {
    const attempts = await redis.incr(key);
    if (attempts === 1) await redis.expire(key, WINDOW_SECONDS);
  } catch (error) {
    console.error("Erro ao registrar tentativa falha no Redis:", error);
  }
}

export async function clearLoginRateLimit(identifier: string, scope = "Login"): Promise<void> {
  try {
    await redis.del(rateLimitKey(identifier, scope));
  } catch (error) {
    console.error("Erro ao limpar rate limit no Redis:", error);
  }
}

export async function refundLoginAttempt(identifier: string, scope = "login"): Promise<void> {
  const key = rateLimitKey(identifier, scope);
  try {
    const left = await redis.decr(key);
    if (left <= 0) await redis.del(key);
  } catch (error) {
    console.error("Erro ao devolver tentativa (Redis):", error);
  }
}