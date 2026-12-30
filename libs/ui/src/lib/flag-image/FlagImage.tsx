import { cx } from '../cx';
import { ImageTag, type ImageTagContent } from '../image-tag/ImageTag';

export type FlagImageProps = {
  src: string;
  /**
   * Texto alternativo obrigatório. Em perguntas, use um texto genérico
   * (ex.: "Bandeira a identificar") para não revelar a resposta.
   */
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  /** Sigla sobre a imagem, com uma dica: diga o mesmo em `alt`. */
  imageTag?: ImageTagContent;
  className?: string;
};

const sizes = {
  sm: 'w-16',
  md: 'w-40',
  lg: 'w-full max-w-lg',
};

/**
 * Bandeira em proporção 4:3, com moldura branca (fina em `sm`). O fundo é branco nos dois
 * temas, porque algumas bandeiras têm áreas transparentes (ex.: Nepal).
 *
 * Os cantos são arredondados por uma máscara branca sobre a imagem, e não cortando a imagem:
 * o corte suaviza cada camada do SVG em separado, e a cor de baixo vaza (ex.: Gibraltar, com
 * branco sobre vermelho, ficava com um fio rosado).
 */
export function FlagImage({ src, alt, size = 'lg', imageTag, className }: FlagImageProps) {
  const small = size === 'sm';
  return (
    <div
      className={cx(
        'border border-line bg-white',
        small ? 'rounded-button p-0.5' : 'rounded-xl p-2',
        sizes[size],
        className,
      )}
    >
      <div className="relative">
        <div
          className={cx(
            'relative aspect-[4/3] overflow-hidden bg-white',
            'after:pointer-events-none after:absolute after:inset-0 after:ring-4 after:ring-white',
            small ? 'after:rounded-xs' : 'after:rounded-md',
          )}
        >
          <img src={src} alt={alt} draggable={false} className="size-full object-cover" />
        </div>
        {/* Fora da área que corta a imagem: a dica pode ser mais larga que ela. */}
        {imageTag && <ImageTag {...imageTag} size={size === 'lg' ? 'lg' : 'sm'} />}
      </div>
    </div>
  );
}
