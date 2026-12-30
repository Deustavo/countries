import { flagUrl } from '@countries/countries';
import { cx, FlagImage, HelpIcon, StepsDialog } from '@countries/ui';
import { type ReactNode, useState } from 'react';
import { QUESTION_TYPE_LABELS } from './config';
import { QUESTION_TYPES, type QuestionType } from './round';

/** Texto de um exemplo; `right` é a resposta certa. */
function SampleText({ children, right = false }: { children: string; right?: boolean }) {
  return (
    <span
      className={cx(
        'flex items-center justify-center rounded-button border px-3 text-sm font-semibold',
        right ? 'border-success bg-success-soft text-success-ink' : 'border-line-strong bg-canvas',
      )}
    >
      {children}
    </span>
  );
}

function SampleFlag({ code, className }: { code: string; className?: string }) {
  return <FlagImage src={flagUrl(code)} alt="" size="sm" className={className} />;
}

/** Miniatura de cada pergunta, só ilustrativa: o Brasil é sempre a resposta certa. */
const SAMPLES: Record<QuestionType, ReactNode> = {
  'flag-to-name': (
    <>
      <SampleFlag code="BR" className="w-20! sm:w-24!" />
      <div className="grid auto-rows-fr gap-1.5">
        <SampleText>Japão</SampleText>
        <SampleText right>Brasil</SampleText>
        <SampleText>França</SampleText>
        <SampleText>Canadá</SampleText>
      </div>
    </>
  ),
  'name-to-flag': (
    <>
      <span className="text-2xl font-bold">Brasil</span>
      <div className="grid grid-cols-2 gap-1.5">
        {['JP', 'FR', 'BR', 'CA'].map((code) => (
          <SampleFlag
            key={code}
            code={code}
            className={cx('w-13! sm:w-14!', code === 'BR' && 'ring-3 ring-success')}
          />
        ))}
      </div>
    </>
  ),
  'type-name': (
    <>
      <SampleFlag code="BR" className="w-20! sm:w-24!" />
      <span className="flex h-11 w-26 items-center rounded-button border-2 border-line-strong bg-canvas px-3 font-semibold">
        Brasil
        <span className="ml-0.5 h-5 w-0.5 bg-ink" />
      </span>
    </>
  ),
  'match-pairs': (
    <div className="grid grid-cols-[auto_auto_auto] items-center gap-y-1.5">
      {[
        ['JP', 'Japão'],
        ['BR', 'Brasil'],
        ['FR', 'França'],
      ].map(([code, name]) => (
        <div key={code} className="contents">
          <SampleFlag code={code} className="w-12!" />
          <span className="w-8 border-t-2 border-dashed border-success" />
          <SampleText right>{name}</SampleText>
        </div>
      ))}
    </div>
  ),
};

const DESCRIPTIONS: Record<QuestionType, string> = {
  'flag-to-name':
    'Aparece uma bandeira e quatro nomes de países. Escolha o nome do país daquela bandeira.',
  'name-to-flag':
    'É o contrário: aparece o nome de um país e quatro bandeiras. Escolha a bandeira dele.',
  'type-name':
    'Aparece só a bandeira, sem opções: escreva o nome do país. Acentos e maiúsculas não fazem diferença, e você escolhe quantas tentativas quer ter.',
  'match-pairs':
    'Aparecem quatro bandeiras e quatro nomes, fora de ordem. Ligue cada bandeira ao seu país até formar todos os pares.',
};

const STEPS = QUESTION_TYPES.map((type) => ({
  title: QUESTION_TYPE_LABELS[type],
  description: DESCRIPTIONS[type],
  illustration: (
    <div className="flex h-40 items-center justify-center gap-3 rounded-button border border-line bg-surface sm:gap-5">
      {SAMPLES[type]}
    </div>
  ),
}));

/** Botão "?" que abre a explicação dos tipos de pergunta, um por etapa. */
export function QuestionTypesHelp() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Entenda os tipos de pergunta"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-button text-ink hover:bg-canvas focus-visible:outline-4 focus-visible:outline-brand"
      >
        <HelpIcon />
      </button>
      <StepsDialog
        open={open}
        title="Tipos de pergunta"
        steps={STEPS}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
