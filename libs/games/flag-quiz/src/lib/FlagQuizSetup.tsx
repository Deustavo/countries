'use client';

import { RoundSetup, type RoundSetupProps, type SetupWords } from '@countries/game-kit';
import { ToggleChip } from '@countries/ui';
import { useId } from 'react';
import { QUESTION_TYPE_LABELS, type QuizConfig, startBlocker } from './config';
import { QuestionTypesHelp } from './QuestionTypesHelp';
import { QUESTION_TYPES, type QuestionType } from './round';

export type FlagQuizSetupProps = Omit<
  RoundSetupProps<QuizConfig>,
  'words' | 'blockerMessage' | 'children'
>;

const WORDS: SetupWords = {
  one: 'bandeira',
  many: 'bandeiras',
  gender: 'feminine',
  attempts: 'Tentativas para escrever o nome',
};

/** Tela de configuração da rodada de Bandeiras: a comum a todos os jogos, com os tipos de pergunta. */
export function FlagQuizSetup(props: FlagQuizSetupProps) {
  const typesId = useId();
  const { questionTypes } = props.config;

  const withType = (type: QuestionType, checked: boolean) =>
    QUESTION_TYPES.filter((t) => (t === type ? checked : questionTypes.includes(t)));

  return (
    <RoundSetup
      {...props}
      words={WORDS}
      blockerMessage={
        startBlocker(props.config, Infinity) === 'types'
          ? 'Selecione pelo menos um tipo de pergunta para começar'
          : undefined
      }
    >
      {(update) => (
        // Não é um `<fieldset>`: dentro de `<legend>`, o "?" entraria no nome do grupo.
        <div role="group" aria-labelledby={typesId} className="flex min-w-0 flex-col">
          {/* A margem negativa compensa a área de clique do "?", mais alta que o título. */}
          <div className="-mt-2.5 mb-0.5 flex items-center gap-1">
            <span id={typesId} className="text-base font-bold">
              Tipos de pergunta
            </span>
            <QuestionTypesHelp />
          </div>
          <div className="flex flex-wrap gap-x-2 gap-y-3">
            {QUESTION_TYPES.map((type) => (
              <ToggleChip
                key={type}
                label={QUESTION_TYPE_LABELS[type]}
                checked={questionTypes.includes(type)}
                onChange={(checked) => update({ questionTypes: withType(type, checked) })}
              />
            ))}
          </div>
        </div>
      )}
    </RoundSetup>
  );
}
