import { describe, expect, it } from "vitest";

import { getArea as getSiteArea } from "@/lib/areas";
import { getArea as getBlogArea } from "@/lib/blog-meta";
import { legacyRedirect } from "@/lib/legacy-redirects";
import { getTopic } from "@/lib/library-search";

describe("legacyRedirect", () => {
  it.each([
    ["/areas/credito-rural", "/areas/agronegocio"],
    ["/areas/endividamento-rural/", "/areas/agronegocio"],
    ["/areas/direito-medico", "/areas/saude"],
    ["/areas/companhias-aereas", "/areas/aereo"],
    ["/areas/concessionarias", "/areas/consumidor"],
    ["/blog/subarea/cobrancas-e-execucoes", "/blog/area/civil"],
    ["/blog/subarea/contratos-e-responsabilidade", "/blog/subarea/contratos-civis"],
    ["/blog/subarea/posse-e-propriedade", "/blog/area/civil"],
    ["/blog/subarea/emprego-e-rescisao", "/blog/area/trabalhista"],
    ["/blog/subarea/jornada-e-horas-extras", "/blog/area/trabalhista"],
    ["/blog/subarea/acidente-e-assedio", "/blog/subarea/acidente-fgts-competencia"],
    ["/subarea/terceirizacao", "/blog/subarea/terceirizacao-e-vinculo"],
  ])("%s vai para %s, que existe", (from, to) => {
    expect(legacyRedirect(from)).toBe(to);
    const [, first, second, third] = to.split("/");
    const found =
      first === "areas"
        ? getSiteArea(second!)
        : second === "area"
          ? getBlogArea(third!)
          : getTopic(third!);
    expect(found).toBeTruthy();
  });

  it.each([
    ["/contato", "/#contato"],
    ["/index.html", "/"],
    ["/quem-somos/index.html", "/quem-somos"],
    ["/areas/index.html", "/areas"],
    ["/areas/tributario/index.html", "/areas/tributario"],
    ["/areas/credito-rural/index.html", "/areas/agronegocio"],
    ["/blog.html", "/blog"],
    ["/blog/area", "/blog/biblioteca"],
    ["/blog/artigo/", "/blog/biblioteca"],
    ["/favicon.ico", "/favicon.png"],
    [
      "/artigo/golpes-fraudes-bancarias-sumula-479",
      "/blog/artigo/golpes-fraudes-bancarias-sumula-479",
    ],
    [
      "/blog/artigo/exclusao-icms-base-pis-cofins-tema-69.",
      "/blog/artigo/exclusao-icms-base-pis-cofins-tema-69",
    ],
    ["/Blog/Artigo/Terceirizacao-Sumula-331-TST%20", "/blog/artigo/terceirizacao-sumula-331-tst"],
  ])("corrige %s", (from, to) => {
    expect(legacyRedirect(from)).toBe(to);
  });

  it.each([
    "/nao-existe",
    "/blog/artigo/nao-existe",
    "/areas/constructor",
    "/assets/index-antigo.js",
    "/api/nada.",
    "/wp-login.php",
    "/%E0%A4%A",
    "//exemplo.com/x",
  ])("não manda %s para fora nem para outro lugar", (path) => {
    const target = legacyRedirect(path);
    expect(target === null || /^\/(?!\/)/.test(target)).toBe(true);
    if (!path.startsWith("//")) expect(target).toBeNull();
  });

  it("não entra em laço: o destino não gera outro redirecionamento", () => {
    for (const from of ["/areas/credito-rural", "/X.", "/subarea/terceirizacao", "/area/civil"]) {
      const to = legacyRedirect(from)!;
      expect(legacyRedirect(to)).toBeNull();
    }
  });
});
