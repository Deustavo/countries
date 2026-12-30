import { flagUrl } from '@countries/countries';
import { cx, MatchTile, type MatchTileState } from '@countries/ui';
import type { Ref } from 'react';
import { continentHint, continentTag, flagLabel } from '../continent-hint';
import type { PairsQuestion, QuizCountry } from '../round';
import type { PairSide, PairsProgress } from '../round-state';
import { QuestionTitle, SPREAD_GAP } from './layout';

export type MatchPairsQuestionProps = {
  question: PairsQuestion;
  /** Catálogo inteiro, para saber se a bandeira tem uma parecida. */
  catalog: readonly QuizCountry[];
  progress: PairsProgress;
  titleRef?: Ref<HTMLHeadingElement>;
  onPick: (side: PairSide, code: string) => void;
};

/** Letra do par, pela ordem em que foi ligado. Não é número porque os números são atalhos. */
function pairLetter(index: number): string {
  return String.fromCharCode('A'.charCodeAt(0) + index);
}

function tileState(side: PairSide, code: string, progress: PairsProgress): MatchTileState {
  const { selected, matched, attempts, showLastError } = progress;
  if (matched.includes(code)) return 'matched';
  if (selected?.side === side && selected.code === code) return 'selected';
  const last = attempts.at(-1);
  const wrong = side === 'flag' ? last?.flagCode : last?.nameCode;
  return showLastError && wrong === code ? 'wrong' : 'idle';
}

/** Resultado da última ligação, para leitores de tela. */
function announcement(question: PairsQuestion, progress: PairsProgress): string {
  const { selected, matched, attempts, showLastError } = progress;
  if (showLastError) {
    const count = attempts.length;
    return `Par errado, tente de novo. ${count} ${count === 1 ? 'erro' : 'erros'} até agora.`;
  }
  const last = question.flags.find((c) => c.code === matched.at(-1));
  return last && !selected ? `Par ${pairLetter(matched.length - 1)} ligado: ${last.name}.` : '';
}

/** "Ligar os pares": 4 bandeiras à esquerda e os 4 nomes à direita. */
export function MatchPairsQuestion({
  question,
  catalog,
  progress,
  titleRef,
  onPick,
}: MatchPairsQuestionProps) {
  const tile = (side: PairSide, country: QuizCountry, index: number) => {
    const { code, name } = country;
    const state = tileState(side, code, progress);
    const hint = side === 'flag' ? continentHint(country, question, catalog) : undefined;
    // Antes de ligada, a bandeira não pode dizer de que país é.
    const label = side === 'name' || state === 'matched' ? name : `Bandeira ${index + 1}`;
    return (
      <MatchTile
        key={code}
        label={flagLabel(label, hint)}
        imageSrc={side === 'flag' ? flagUrl(code) : undefined}
        imageTag={continentTag(hint)}
        state={state}
        badge={state === 'matched' ? pairLetter(progress.matched.indexOf(code)) : undefined}
        shortcut={side === 'flag' ? index + 1 : question.flags.length + index + 1}
        onSelect={() => onPick(side, code)}
      />
    );
  };
  // Linhas iguais: como as duas colunas têm a mesma altura, os blocos ficam alinhados.
  const column = 'grid min-w-0 auto-rows-fr gap-2';

  return (
    <div
      className={cx(
        'row-span-3 row-start-1 grid grid-cols-2 grid-rows-[auto_1fr] gap-x-2 gap-y-4 short:gap-y-3 md:col-span-2 md:row-span-2',
        SPREAD_GAP,
      )}
    >
      <QuestionTitle ref={titleRef} className="col-span-2">
        Ligue cada bandeira ao seu país
      </QuestionTitle>
      <div role="group" aria-label="Bandeiras" className={column}>
        {question.flags.map((country, i) => tile('flag', country, i))}
      </div>
      <div role="group" aria-label="Países" className={column}>
        {question.names.map((country, i) => tile('name', country, i))}
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement(question, progress)}
      </p>
    </div>
  );
}
