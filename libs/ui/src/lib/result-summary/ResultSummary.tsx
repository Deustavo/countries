import type { ReactNode } from 'react';
import { cx } from '../cx';
import { FlagImage } from '../flag-image/FlagImage';

export type ResultMistake = {
  id: string;
  imageSrc: string;
  /** Nome correto, mostrado ao lado da imagem. */
  label: string;
};

export type ResultSummaryProps = {
  correct: number;
  total: number;
  mistakes: readonly ResultMistake[];
  /** Ações ao final (ex.: "Jogar novamente"). */
  actions?: ReactNode;
  className?: string;
};

export function resultHeadline(correct: number, total: number): string {
  if (total > 0 && correct === total) return 'Perfeito!';
  const ratio = total > 0 ? correct / total : 0;
  if (ratio >= 0.7) return 'Muito bem!';
  if (ratio >= 0.4) return 'Bom treino!';
  return 'Continue praticando!';
}

/** Resumo do fim de uma rodada: acertos e itens errados com a resposta correta. */
export function ResultSummary({
  correct,
  total,
  mistakes,
  actions,
  className,
}: ResultSummaryProps) {
  return (
    <section
      aria-labelledby="result-summary-title"
      className={cx('flex w-full max-w-md flex-col items-center gap-6 text-center', className)}
    >
      <div className="flex flex-col gap-2">
        <h2 id="result-summary-title" className="text-3xl font-extrabold">
          {resultHeadline(correct, total)}
        </h2>
        <p className="text-xl font-bold">
          <span className="text-success-ink">{correct}</span> de {total} acertos
        </p>
      </div>

      {mistakes.length > 0 ? (
        <div className="w-full text-left">
          <h3 className="mb-3 text-lg font-extrabold">Para revisar</h3>
          <ul className="flex flex-col gap-2">
            {mistakes.map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-3 rounded-card border-2 border-line bg-surface p-2"
              >
                <FlagImage src={m.imageSrc} alt="" size="sm" />
                <span className="font-bold">{m.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="font-bold text-success-ink">Você não errou nenhuma!</p>
      )}

      {actions && <div className="flex w-full flex-col gap-3">{actions}</div>}
    </section>
  );
}
