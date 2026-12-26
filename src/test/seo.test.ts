import { afterEach, describe, expect, it } from "vitest";

import { AREAS } from "@/lib/areas";
import { mayHaveSession } from "@/lib/auth-attacher-lazy";
import { clipDescription, faqJsonLd, pageHead } from "@/lib/seo";

describe("clipDescription", () => {
  it("mantém textos curtos e corta os longos no fim de uma palavra", () => {
    expect(clipDescription("Texto curto.")).toBe("Texto curto.");
    const long = clipDescription("palavra, ".repeat(40));
    expect(long.length).toBeLessThanOrEqual(160);
    expect(long.endsWith("palavra…")).toBe(true);
  });
});

describe("pageHead", () => {
  it("usa o domínio com www no endereço canônico e na imagem de compartilhamento", () => {
    const head = pageHead({ title: "T", description: "D", path: "/areas" });
    expect(head.links).toEqual([
      { rel: "canonical", href: "https://www.fujiiadvogados.com.br/areas" },
    ]);
    expect(head.meta).toContainEqual({
      property: "og:image",
      content: "https://www.fujiiadvogados.com.br/og/padrao.jpg",
    });
  });

  it("não deixa um texto encerrar a tag dos dados estruturados", () => {
    const head = pageHead({
      title: "T",
      description: "D",
      path: "/",
      jsonLd: [faqJsonLd([{ q: "</script><b>", a: "r" }])],
    });
    expect(head.scripts[0]?.children).not.toContain("<");
    expect(JSON.parse(head.scripts[0]!.children).mainEntity[0].name).toBe("</script><b>");
  });
});

describe("Fotos das áreas", () => {
  it("têm quatro tamanhos para o navegador escolher", () => {
    for (const area of AREAS) expect(area.imageSrcSet.split(", ")).toHaveLength(4);
  });
});

describe("mayHaveSession", () => {
  afterEach(() => localStorage.clear());

  it("só pede a biblioteca de login quando há sessão guardada", () => {
    expect(mayHaveSession()).toBe(false);
    localStorage.setItem("sb-projeto-auth-token", "{}");
    expect(mayHaveSession()).toBe(true);
  });
});
