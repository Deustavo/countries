'use client';

import { RoundSetup, type RoundSetupProps, type SetupWords } from '@countries/game-kit';
import { SegmentedControl } from '@countries/ui';
import { type MapConfig, parsePrompt, PROMPT_LABELS, PROMPTS } from './config';

export type MapGlobeSetupProps = Omit<
  RoundSetupProps<MapConfig>,
  'words' | 'blockerMessage' | 'children'
>;

const WORDS: SetupWords = {
  one: 'país',
  many: 'países',
  gender: 'masculine',
  attempts: 'Tentativas por pergunta',
};

const PROMPT_OPTIONS = PROMPTS.map((value) => ({ value, label: PROMPT_LABELS[value] }));

/** Tela de configuração do globo: a comum a todos os jogos, com o que a pergunta mostra. */
export function MapGlobeSetup(props: MapGlobeSetupProps) {
  return (
    <RoundSetup {...props} words={WORDS}>
      {(update) => (
        <SegmentedControl
          legend="Mostrar na pergunta"
          options={PROMPT_OPTIONS}
          value={props.config.prompt}
          onChange={(value) => update({ prompt: parsePrompt(value) })}
        />
      )}
    </RoundSetup>
  );
}
