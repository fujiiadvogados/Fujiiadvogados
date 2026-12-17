import { describe, expect, it } from "vitest";
import { articles, lastRevisionDate, visibleRevisions, type Article } from "@/lib/content";

const base: Pick<Article, "date" | "revisions"> = {
  date: "2026-11-03",
  revisions: [
    {
      date: "2026-12-10",
      summary: "Nova lei.",
      source: { label: "DOU", url: "https://www.in.gov.br/x" },
    },
    {
      date: "2026-12-20",
      summary: "Agendada.",
      source: { label: "STJ", url: "https://www.stj.jus.br/y" },
    },
  ],
};

describe("atualizações de artigos", () => {
  it("mostra a atualização mais recente já em vigor", () => {
    expect(lastRevisionDate(base, "2026-12-17")).toBe("2026-12-10");
    expect(lastRevisionDate(base, "2026-12-20")).toBe("2026-12-20");
    expect(lastRevisionDate(base, "2026-12-01")).toBeUndefined();
  });

  it("artigo sem atualização não mostra 'Atualizado em'", () => {
    expect(lastRevisionDate({ date: "2026-11-03" }, "2026-12-17")).toBeUndefined();
  });

  it("histórico só traz o que já está em vigor, do mais recente ao mais antigo", () => {
    expect(visibleRevisions(base, "2026-12-17").map((r) => r.date)).toEqual(["2026-12-10"]);
    expect(visibleRevisions(base, "2026-12-31").map((r) => r.date)).toEqual([
      "2026-12-20",
      "2026-12-10",
    ]);
  });

  it("toda atualização cadastrada cita fonte https e tem data válida", () => {
    for (const a of articles) {
      for (const r of a.revisions ?? []) {
        expect(r.source.url, a.slug).toMatch(/^https:\/\//);
        expect(r.date, a.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(r.summary.trim().length, a.slug).toBeGreaterThan(0);
      }
    }
  });
});
