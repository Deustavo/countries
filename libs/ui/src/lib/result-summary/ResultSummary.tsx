import type { ReactNode } from 'react';
import { cx } from '../cx';

export type ResultMistake = {
  id: string;
  imageSrc: string;
  /** Nome correto, mostrado abaixo da imagem. */
  label: string;
};

export type ResultSummaryProps = {
  correct: number;
  total: number;
  mistakes: readonly ResultMistake[];
  /** Título do resultado; padrão: um elogio conforme os acertos. */
  headline?: string;
  /** Abaixo do título (ex.: o placar de uma partida). */
  details?: ReactNode;
  /** Texto no lugar da revisão, quando não há erros. */
  emptyMessage?: string;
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

/**
 * Resumo do fim de uma rodada: acertos e itens errados com a resposta correta. A partir de
 * `md`, em duas colunas iguais: o placar à esquerda, a revisão e as ações à direita.
 */
export function ResultSummary({
  correct,
  total,
  mistakes,
  headline = resultHeadline(correct, total),
  details,
  emptyMessage = 'Você não errou nenhuma!',
  actions,
  className,
}: ResultSummaryProps) {
  return (
    <section
      aria-labelledby="result-summary-title"
      className={cx(
        'grid w-full gap-8 md:grid-cols-2 md:gap-16 lg:gap-30',
        // Com muitos erros a coluna da direita passa da tela; o placar fica no topo.
        mistakes.length > 6 ? 'md:items-start' : 'md:items-center',
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-3xl font-bold">
          <span className="text-[7.5rem] leading-none lg:text-[11.875rem]">{correct}</span> de{' '}
          {total} acertos
        </p>
        <h2 id="result-summary-title" className="text-4xl font-bold">
          {headline}
        </h2>
        {details}
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        {mistakes.length > 0 ? (
          <div>
            <h3 className="mb-3 text-xl font-bold">Para revisar</h3>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-4 min-[24rem]:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
              {mistakes.map((m) => (
                <li key={m.id} className="flex min-w-0 flex-col gap-1.5">
                  {/* Fundo branco nos dois temas: algumas bandeiras têm transparência. */}
                  <img
                    src={m.imageSrc}
                    alt=""
                    className="aspect-[4/3] w-full rounded-button border border-line bg-white object-cover"
                  />
                  <span className="text-[1rem] leading-tight font-semibold wrap-break-word">
                    {m.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="rounded-button border border-success bg-success-soft px-4 py-3 font-bold text-success-ink">
            {emptyMessage}
          </p>
        )}

        {actions && <div className="flex flex-col gap-3.5">{actions}</div>}
      </div>
    </section>
  );
}
