import { cx } from '../cx';

export type CodeStripProps = {
  text: string;
  className?: string;
};

/** Caracteres suficientes para a faixa passar da borda da maior folha; a sobra é cortada. */
const FILL_LENGTH = 160;

function toCode(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .replace(/\s/g, '<')
    .padEnd(FILL_LENGTH, '<');
}

/** Faixa de código decorativa, como a linha de leitura mecânica de um documento. */
export function CodeStrip({ text, className }: CodeStripProps) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'pointer-events-none overflow-hidden rounded-b-card bg-canvas/70 px-4.5 py-2.5 font-mono text-sm font-bold whitespace-nowrap select-none md:px-6 md:pt-3 lg:px-10 md:pb-4.5 md:text-[1.375rem]',
        className,
      )}
    >
      {toCode(text)}
    </div>
  );
}
