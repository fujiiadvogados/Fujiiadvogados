/**
 * Quando o último cartão sobraria sozinho na última linha (tanto na grade de 2 colunas
 * quanto na de 3, como já aconteceu com 7 áreas), ele passa a ocupar a linha inteira.
 * Nos outros casos nada muda.
 */
export function areaGridSpan(
  index: number,
  total: number,
  cols: { two: "sm" | "md"; three: "lg" | "xl" },
): { wide: boolean; className: string } {
  const orphan = index === total - 1 && total % 2 === 1 && total % 3 === 1;
  if (!orphan) return { wide: false, className: "" };
  const two = cols.two === "sm" ? "sm:col-span-2" : "md:col-span-2";
  const three = cols.three === "lg" ? "lg:col-span-3" : "xl:col-span-3";
  return { wide: true, className: `${two} ${three}` };
}
