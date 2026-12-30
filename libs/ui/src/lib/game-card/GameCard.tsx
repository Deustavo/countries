import type { ReactNode } from 'react';
import { cx } from '../cx';

export type GameCardProps = {
  title: string;
  /** Texto curto abaixo do título. Sem ele, sobra mais altura para a ilustração. */
  description?: string;
  /**
   * Ilustração decorativa do jogo (brasão, imagens, SVG), acima do texto. A área dela é um
   * container: `cqw` mede a largura interna do cartão.
   */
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
 * Cartão quadrado de um jogo, feito para uma grade: ilustração, texto e, embaixo, a ação. Se o
 * conteúdo não couber no quadrado (cartão muito estreito), o cartão cresce na altura.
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
        'flex aspect-square w-full flex-col gap-3 rounded-card border-2 bg-canvas p-4',
        'text-center',
        inactive ? 'border-dashed border-line text-muted' : 'border-brand',
        className,
      )}
    >
      {illustration && (
        <div aria-hidden="true" className="@container flex flex-1 items-center justify-center">
          {illustration}
        </div>
      )}
      <div>
        <h2 className="text-2xl leading-tight font-bold">{title}</h2>
        {description && <p className="mt-1 leading-snug text-balance">{description}</p>}
      </div>
      <div className="mt-auto">{action}</div>
    </article>
  );
}
