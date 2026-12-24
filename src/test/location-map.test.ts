import { describe, expect, it } from "vitest";

import { MAPS_DIRECTIONS_LINK, MAPS_EMBED_URL, MAPS_LINK, OFFICE_COORDS } from "@/lib/site";

describe("mapa do escritório", () => {
  const { lat, lng } = OFFICE_COORDS;

  it("centra o mapa da página nas coordenadas do escritório", () => {
    expect(MAPS_EMBED_URL).toContain(`!2d${lng}!3d${lat}!`);
  });

  it("não pede ao Google a ficha de um lugar (causa do aviso 'Place info couldn't load')", () => {
    const url = new URL(MAPS_EMBED_URL);
    expect(url.pathname).toBe("/maps/embed");
    expect(url.searchParams.has("q")).toBe(false);
  });

  it("leva os botões ao mesmo ponto", () => {
    expect(new URL(MAPS_LINK).searchParams.get("query")).toBe(`${lat},${lng}`);
    expect(new URL(MAPS_DIRECTIONS_LINK).searchParams.get("destination")).toBe(`${lat},${lng}`);
  });
});
