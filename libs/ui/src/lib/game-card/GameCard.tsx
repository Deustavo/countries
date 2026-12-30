import type { ReactNode } from 'react';
import { cx } from '../cx';

export type GameCardProps = {
  title: string;
  description: string;
  /** Ilustração do jogo (imagem, emoji, SVG). */
  illustration?: ReactNode;
  /** Ação principal, normalmente um link estilizado com `buttonClasses()`. */
  action: ReactNode;
  className?: string;
};

/** Cartão de um jogo na página inicial. */
export function GameCard({ title, description, illustration, action, className }: GameCardProps) {
  return (
    <article
      className={cx(
        'flex flex-col gap-4 rounded-card border-2 border-line bg-surface p-6 shadow-press',
        className,
      )}
    >
      {illustration && (
        <div
          aria-hidden="true"
          className="flex h-32 items-center justify-center rounded-card bg-canvas"
        >
          {illustration}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1">
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <p className="text-muted">{description}</p>
      </div>
      {action}
    </article>
  );
}
