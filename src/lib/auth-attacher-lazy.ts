import { createMiddleware } from "@tanstack/react-start";

/*
 * Mesma função de src/integrations/supabase/auth-attacher.ts (envia o token de quem está logado
 * nas chamadas ao servidor), mas a biblioteca do Supabase só é baixada quando existe uma sessão.
 * O visitante comum do site e do blog não faz login e não precisa carregá-la.
 */
export function mayHaveSession(win: Window = window): boolean {
  // Dentro do editor da Lovable a sessão vem da janela de fora, não do localStorage.
  if (win.parent !== win) return true;
  try {
    return Object.keys(win.localStorage).some((key) => /^sb-.+-auth-token/.test(key));
  } catch {
    // Armazenamento bloqueado: o Supabase guarda a sessão em memória, então pergunta a ele.
    return true;
  }
}

export const attachAuthWhenSignedIn = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    let token: string | undefined;
    if (typeof window !== "undefined" && mayHaveSession()) {
      try {
        const { supabase } = await import("@/integrations/supabase/client");
        const { data } = await supabase.auth.getSession();
        token = data.session?.access_token;
      } catch {
        token = undefined;
      }
    }
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  },
);
