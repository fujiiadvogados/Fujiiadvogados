import logo from "@/assets/brand-logo.svg";
import logoReverse from "@/assets/brand-logo-reverse.svg";

/*
 * Assinatura completa em vetor, traçada da arte "Logo 1" (src/assets/Logo1.jpeg):
 * - logo: dourado escuro, para fundos claros;
 * - logo-reverse: dourado claro, para fundos azul-marinho.
 * O carrossel usa as mesmas formas separadas (brand-symbol-gold.svg e brand-wordmark-gold.svg).
 */
const SOURCES = { logo, "logo-reverse": logoReverse } as const;

type BrandMarkProps = {
  variant?: keyof typeof SOURCES;
  /** Defina a altura OU a largura; a outra dimensão segue a proporção da imagem. */
  className?: string;
  /**
   * Vazio (padrão) quando o nome já é anunciado pelo link que envolve a marca;
   * informe o nome do escritório quando a imagem estiver sozinha.
   */
  alt?: string;
  priority?: boolean;
};

export function BrandMark({
  variant = "logo",
  className = "h-12 w-auto",
  alt = "",
  priority = false,
}: BrandMarkProps) {
  return (
    <img
      src={SOURCES[variant]}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={1335}
      height={321}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      className={`block max-w-full shrink-0 object-contain ${className}`}
    />
  );
}
