import { Button, cx } from '@countries/ui';
import { ExitButton } from './GameSheet';
import { SPREAD_COLUMNS } from './questions/layout';

export type EndlessHeaderProps = {
  /** Número da pergunta atual, a partir de 1. */
  position: number;
  correct: number;
  /** Se já há alguma resposta: sem nenhuma, não há resultado para mostrar. */
  canFinish: boolean;
  onExit: () => void;
  onFinish: () => void;
};

/** Cabeçalho da rodada infinita: sem um total, o placar fica no lugar do progresso. */
export function EndlessHeader({
  position,
  correct,
  canFinish,
  onExit,
  onFinish,
}: EndlessHeaderProps) {
  return (
    <header className={cx('flex items-center gap-3 pt-3 md:grid md:pt-5', SPREAD_COLUMNS)}>
      <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">
        <ExitButton label="Sair da rodada" onClick={onExit} />
        {/* Não é uma região viva: o painel de feedback já anuncia o resultado da resposta. */}
        <div className="leading-tight tabular-nums md:flex md:gap-4">
          <p className="font-bold">Pergunta {position}</p>
          <p className="text-muted">
            {correct} {correct === 1 ? 'acerto' : 'acertos'}
          </p>
        </div>
      </div>
      <Button
        variant="secondary"
        size="compact"
        aria-disabled={canFinish ? undefined : true}
        onClick={canFinish ? onFinish : undefined}
        className="shrink-0 md:justify-self-end"
      >
        Encerrar
      </Button>
    </header>
  );
}
