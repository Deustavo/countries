import type { ReactNode } from 'react';
import { cx } from '../cx';

export type GameCardProps = {
  title: string;
  description: string;
  /** Ilustração decorativa do jogo (brasão, imagens, SVG), pequena, à esquerda do texto. */
  illustration?: ReactNode;
  /**
   * Ação principal, normalmente um link estilizado com `buttonClasses()`. Num cartão `inactive`,
   * é só um texto que diz por que o jogo não abre (ex.: "Em breve").
   */
  action: ReactNode;
  /** Jogo ainda indisponível: moldura e textos mais discretos. */
  inactive?: boolean;
  className?: string;
};

/**
 * Cartão compacto de um jogo, feito para uma lista vertical: ilustração, texto e ação em uma
 * linha. Em telas estreitas, a ação ocupa a linha de baixo.
 */
export function GameCard({
  title,
  description,
  illustration,
  action,
  inactive = false,
  className,
}: GameCardProps) {
  return (
    <article
      className={cx(
        'flex flex-wrap items-center gap-4 rounded-card border-2 bg-canvas p-4',
        'sm:flex-nowrap sm:gap-5 sm:px-5',
        inactive ? 'border-dashed border-line text-muted' : 'border-brand',
        className,
      )}
    >
      {illustration && (
        <div aria-hidden="true" className="shrink-0">
          {illustration}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="text-2xl leading-tight font-bold">{title}</h2>
        <p className="mt-1 leading-snug">{description}</p>
      </div>
      <div className="w-full sm:w-auto sm:shrink-0">{action}</div>
    </article>
  );
}
