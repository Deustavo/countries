import { cx } from '../cx';

export type FlagImageProps = {
  src: string;
  /**
   * Texto alternativo obrigatório. Em perguntas, use um texto genérico
   * (ex.: "Bandeira a identificar") para não revelar a resposta.
   */
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

const sizes = {
  sm: 'w-16',
  md: 'w-40',
  lg: 'w-full max-w-sm',
};

/**
 * Bandeira em proporção 4:3, com borda arredondada. O fundo é branco nos dois temas,
 * porque algumas bandeiras têm áreas transparentes (ex.: Nepal).
 */
export function FlagImage({ src, alt, size = 'lg', className }: FlagImageProps) {
  return (
    <div
      className={cx(
        'aspect-[4/3] overflow-hidden rounded-card border-2 border-line bg-white',
        size === 'sm' && 'rounded-md border',
        sizes[size],
        className,
      )}
    >
      <img src={src} alt={alt} draggable={false} className="size-full object-cover" />
    </div>
  );
}
