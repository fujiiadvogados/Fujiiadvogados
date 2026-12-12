import { describe, expect, it } from "vitest";
import { clientIp, createRateLimiter, ipKey } from "@/lib/rate-limit.server";

describe("createRateLimiter", () => {
  it("bloqueia ao passar do limite e libera depois da janela", () => {
    const rl = createRateLimiter(60_000);
    const keys: Array<[string, number]> = [["a", 2]];
    expect(rl.hit(keys, 0)).toBeNull();
    expect(rl.hit(keys, 1000)).toBeNull();
    expect(rl.hit(keys, 2000)).toBe(58);
    expect(rl.hit(keys, 60_001)).toBeNull();
  });

  it("limite global vale para todos os IPs", () => {
    const rl = createRateLimiter(60_000);
    expect(
      rl.hit(
        [
          [ipKey("x", "1.1.1.1"), 5],
          ["g", 1],
        ],
        0,
      ),
    ).toBeNull();
    expect(
      rl.hit(
        [
          [ipKey("x", "2.2.2.2"), 5],
          ["g", 1],
        ],
        0,
      ),
    ).not.toBeNull();
  });

  it("lê o IP do primeiro x-forwarded-for", () => {
    const req = new Request("https://x.test", {
      headers: { "x-forwarded-for": "9.9.9.9, 10.0.0.1" },
    });
    expect(clientIp(req)).toBe("9.9.9.9");
    expect(ipKey("p", "9.9.9.9")).not.toContain("9.9.9.9");
  });
});
