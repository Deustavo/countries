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
  lg: 'w-full max-w-lg',
};

/**
 * Bandeira em proporção 4:3, com moldura branca (fina em `sm`). O fundo é branco nos dois
 * temas, porque algumas bandeiras têm áreas transparentes (ex.: Nepal).
 */
export function FlagImage({ src, alt, size = 'lg', className }: FlagImageProps) {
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
      <div
        className={cx('aspect-[4/3] overflow-hidden bg-white', small ? 'rounded-xs' : 'rounded-md')}
      >
        <img src={src} alt={alt} draggable={false} className="size-full object-cover" />
      </div>
    </div>
  );
}
