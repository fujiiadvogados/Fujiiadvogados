// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Plugin } from "vite";

/*
 * Formulário de contato no desenvolvimento.
 * O endpoint é PHP (public/api/contato.php) e o servidor do Vite NÃO executa PHP: sem
 * tratamento, ele devolveria o código-fonte do arquivo como estático.
 * - Com CONTACT_API_DEV_TARGET (ex.: http://localhost:8088, ver docker-compose.dev.yml),
 *   a rota é encaminhada para um Apache+PHP real.
 * - Sem a variável, a rota responde um JSON 503 explícito (nunca o código-fonte).
 */
const CONTACT_PATH = "/api/contato.php";
const contactTarget = process.env["CONTACT_API_DEV_TARGET"];

function contactDevFallback(): Plugin {
  return {
    name: "fujii-contact-dev-fallback",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(CONTACT_PATH, (_req, res) => {
        res.statusCode = 503;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(
          JSON.stringify({
            ok: false,
            code: "dev_no_php",
            message: "Servidor PHP de desenvolvimento não configurado.",
          }),
        );
      });
    },
  };
}

/*
 * Cabeçalhos de segurança em todas as respostas (páginas, arquivos e APIs) na Vercel.
 * O public/.htaccess só vale na Hostinger; aqui a regra vai para .vercel/output/config.json.
 * A CSP é só a parte que não quebra a hidratação nem o Supabase: impede o site de ser
 * aberto dentro de outro site (clickjacking), plugins e troca da URL base.
 */
const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Content-Security-Policy":
    "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; upgrade-insecure-requests",
};

/*
 * CRM no domínio do site (ADR-0026 no repo do CRM): www.fujiiadvogados.com.br/crm/* é encaminhado
 * (rewrite externo da Vercel, sem redirecionar o navegador) para o projeto Vercel do CRM, que aceita o
 * prefixo /crm. Fica antes das demais regras: o site não processa nada em /crm, e os cabeçalhos de
 * segurança dessas respostas são os do próprio CRM.
 */
const CRM_ORIGIN = (process.env["CRM_ORIGIN"] ?? "https://fujii-legal-intelligence-crm.vercel.app").replace(/\/+$/, "");
export const CRM_ROUTES = [
  { src: "^/crm/?$", status: 308, headers: { Location: "/crm/painel/" } },
  { src: "^/crm/(.*)$", dest: `${CRM_ORIGIN}/crm/$1` },
  // Endereço do painel sem o /crm (atalho ou link antigo): sem isto, o visitante cai no 404 do site.
  { src: "^/painel(?:/.*)?$", status: 307, headers: { Location: "/crm/painel/", "Cache-Control": "no-store" } },
];

/*
 * Atalho para o webmail da Hostinger: www.fujiiadvogados.com.br/webmail leva ao login
 * oficial. A Hostinger informa que o endereço do webmail é fixo e que integrar o webmail ao site
 * (proxy ou iframe) não é suportado por segurança; o caminho suportado é um link. Por isso é um
 * redirecionamento 307 (temporário, sem cache permanente no navegador) e não um rewrite: a senha
 * do e-mail é digitada direto na Hostinger e nunca passa pela Vercel nem pelo site.
 */
export const WEBMAIL_URL = "https://mail.hostinger.com/auth/login";
export const WEBMAIL_ROUTES = [
  { src: "^/webmail/?$", status: 307, headers: { Location: WEBMAIL_URL, "Cache-Control": "no-store" } },
];

export default defineConfig({
  // Rota da Vercel com "continue": os cabeçalhos entram e o roteamento segue normal
  // (arquivos estáticos e páginas do servidor). routeRules do Nitro não põe "continue".
  // O tipo do pacote da Lovable só lista algumas opções do Nitro; "vercel" é repassada igual.
  nitro: {
    vercel: {
      config: { routes: [...CRM_ROUTES, ...WEBMAIL_ROUTES, { src: "/(.*)", headers: SECURITY_HEADERS, continue: true }] },
    },
  } as Record<string, unknown>,
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: contactTarget
    ? { server: { proxy: { [CONTACT_PATH]: { target: contactTarget, changeOrigin: false } } } }
    : { plugins: [contactDevFallback()] },
});
