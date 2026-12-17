/*
 * Limite simples de requisições por janela, em memória da instância (melhor esforço:
 * a Vercel pode ter várias instâncias e reiniciá-las). Serve para conter abuso de rotas
 * públicas que gastam crédito (IA). O IP é guardado só como hash.
 */
import { createHash } from "node:crypto";

export function clientIp(request: Request): string {
  return (
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export function createRateLimiter(windowMs: number) {
  const buckets = new Map<string, number[]>();
  return {
    /** Registra a tentativa se couber; senão devolve os segundos até liberar. */
    hit(keys: Array<[string, number]>, now = Date.now()): number | null {
      let retry: number | null = null;
      for (const [key, max] of keys) {
        const list = (buckets.get(key) ?? []).filter((t) => t > now - windowMs);
        buckets.set(key, list);
        if (list.length >= max) {
          retry = Math.max(retry ?? 0, Math.ceil((list[0]! + windowMs - now) / 1000));
        }
      }
      if (retry !== null) return retry;
      for (const [key] of keys) buckets.get(key)!.push(now);
      return null;
    },
    reset() {
      buckets.clear();
    },
  };
}

export const ipKey = (prefix: string, ip: string) =>
  `${prefix}:${createHash("sha256").update(ip).digest("hex").slice(0, 32)}`;
