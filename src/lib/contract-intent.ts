/**
 * Pedido de fechamento de contrato no chat do site (mesma regra do CRM: src/modules/openclaw/bridge.js).
 * Quem responde é o CRM (lista dos 13 dados e conferência). Esta cópia serve só de reserva: se o CRM não
 * responder (fora do ar ou limite atingido), o site mostra a mesma lista em vez de mandar o pedido para a IA.
 */

const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ");

const CLOSING_INTENT =
  /\b(fech|assin|firm)\w*\s+(o |esse |este |um |meu |nosso |a )?contrato\b|\bquero contratar\b|\bcontratar (voces|o escritorio|os servicos)\b/;
const CLOSING_VERB = /^(fech|feix|fexa|assin|asin|firm)/;
const ARTICLES = new Set([
  "o",
  "a",
  "um",
  "uma",
  "esse",
  "este",
  "essa",
  "meu",
  "nosso",
  "logo",
  "ja",
]);

function editDistance(a: string, b: string): number {
  let row: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next: number[] = [i];
    for (let j = 1; j <= b.length; j++) {
      const del = (row[j] ?? 0) + 1;
      const ins = (next[j - 1] ?? 0) + 1;
      const sub = (row[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1);
      next.push(Math.min(del, ins, sub));
    }
    row = next;
  }
  return row[b.length] ?? 0;
}

const looksLike = (word: string, target: string) =>
  Math.abs(word.length - target.length) <= 2 && editDistance(word, target) <= 2;

function fuzzyClosingIntent(folded: string): boolean {
  const words = folded
    .replace(/[^a-z0-9 ]/g, " ")
    .split(" ")
    .filter(Boolean);
  if (words.length > 12) return false;
  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? "";
    if (CLOSING_VERB.test(word)) {
      let j = i + 1;
      while (j <= i + 2 && ARTICLES.has(words[j] ?? "")) j++;
      const target = words[j];
      if (target && looksLike(target, "contrato")) return true;
    }
    const next = words[i + 1];
    if (
      word === "quero" &&
      next &&
      looksLike(next, "contratar") &&
      editDistance(next, "contratar") <= editDistance(next, "contrato")
    )
      return true;
  }
  return false;
}

export function isContractIntent(text: string): boolean {
  const folded = fold(text);
  return CLOSING_INTENT.test(folded) || fuzzyClosingIntent(folded);
}

/** Mesmo texto que o CRM envia (contractDataRequestMessage). */
export const CONTRACT_LIST = [
  "Para prepararmos o seu contrato de honorários, por favor responda copiando a lista abaixo e preenchendo cada item:",
  "",
  "1. Nome completo:",
  "2. Nacionalidade:",
  "3. Estado civil:",
  "4. Profissão:",
  "5. RG (com órgão emissor):",
  "6. CPF:",
  "7. Endereço completo (rua, número, bairro):",
  "8. Cidade:",
  "9. Estado (UF):",
  "10. CEP:",
  "11. Telefone/WhatsApp:",
  "12. E-mail (para receber o link de assinatura):",
  "13. Assunto do caso (ex. tributário, bancário):",
  "",
  "Esses dados são usados somente para elaborar o contrato e ficam protegidos pelo sigilo profissional e pela LGPD.",
].join("\n");
