/*
 * Versões WebP geradas por scripts/gen-images.py (src/assets/webp/<nome>-<largura>.webp).
 * O navegador escolhe o tamanho pelo srcSet + sizes; "src" é a reserva para navegadores antigos.
 */
const FILES = import.meta.glob<string>("../assets/webp/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

export type ResponsiveImage = { src: string; srcSet: string };

export function responsiveImage(name: string): ResponsiveImage {
  const versions = Object.entries(FILES)
    .flatMap(([path, url]) => {
      const match = /\/([^/]+)-(\d+)\.webp$/.exec(path);
      return match?.[1] === name ? [{ width: Number(match[2]), url }] : [];
    })
    .sort((a, b) => a.width - b.width);
  const middle = versions[Math.floor(versions.length / 2)];
  if (!middle) {
    throw new Error(`Imagem "${name}" sem versão WebP: rode python3 scripts/gen-images.py`);
  }
  return {
    src: middle.url,
    srcSet: versions.map((v) => `${v.url} ${v.width}w`).join(", "),
  };
}
