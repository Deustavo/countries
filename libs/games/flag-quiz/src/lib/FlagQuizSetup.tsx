'use client';

import { flagUrl, type Region } from '@countries/countries';
import {
  Button,
  Disclosure,
  ScrollHint,
  SearchField,
  SegmentedControl,
  SelectableTile,
  Switch,
  ToggleChip,
} from '@countries/ui';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_CONFIG,
  effectiveRoundSize,
  filterCandidates,
  MAX_ATTEMPTS_OPTIONS,
  type MaxAttemptsOption,
  MIN_POOL_SIZE,
  QUESTION_TYPE_LABELS,
  type QuizConfig,
  regionCounts,
  REGIONS,
  ROUND_SIZE_OPTIONS,
  type RoundSizeOption,
  selectPool,
  startBlocker,
} from './config';
import { DIFFICULTIES, type Difficulty, DIFFICULTY_LABELS } from './difficulty';
import { ExitLink } from './GameSheet';
import { QuestionTypesHelp } from './QuestionTypesHelp';
import { QUESTION_TYPES, type QuestionType, type QuizCountry } from './round';
import { matchesSearch } from './search';

export type FlagQuizSetupProps = {
  catalog: readonly QuizCountry[];
  config: QuizConfig;
  /** Chamado a cada opção editada à mão; quem controla a tela passa a dificuldade para `custom`. */
  onChange: (config: QuizConfig) => void;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  /** Chamado ao acionar "Começar", só quando nada impede a rodada de começar. */
  onStart: () => void;
  /** Para onde o botão "×" (sair) leva. */
  exitHref?: string;
  /** Sai no lugar da navegação do "×", para a tela se despedir antes. */
  onExit?: () => void;
  /** Leva o foco ao título ao montar (ao voltar do resultado). */
  focusHeadingOnMount?: boolean;
};

const DIFFICULTY_OPTIONS = DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d] }));

const SIZE_OPTIONS = ROUND_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: size === 'endless' ? 'Infinita' : String(size),
}));

const ATTEMPTS_OPTIONS = MAX_ATTEMPTS_OPTIONS.map((n) => ({
  value: String(n),
  label: n === 'unlimited' ? 'Infinitas' : String(n),
}));

function parseAttempts(value: string): MaxAttemptsOption {
  return MAX_ATTEMPTS_OPTIONS.find((n) => String(n) === value) ?? DEFAULT_CONFIG.maxAttempts;
}

function parseSize(value: string): RoundSizeOption {
  return ROUND_SIZE_OPTIONS.find((s) => String(s) === value) ?? 10;
}

/** Por que a rodada não pode começar. */
const BLOCKER_MESSAGES = {
  pool: `Selecione pelo menos ${MIN_POOL_SIZE} bandeiras para começar`,
  types: 'Selecione pelo menos um tipo de pergunta para começar',
};

/** Número em destaque no resumo do rodapé. Pisca e quica quando muda, mas não ao aparecer. */
function SummaryCount({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const [changed, setChanged] = useState(false);
  if (value !== shown) {
    setShown(value);
    setChanged(true);
  }

  return (
    // A `key` recria o elemento a cada valor, para a animação recomeçar.
    <strong
      key={value}
      className={`inline-block text-2xl leading-none font-bold text-ink tabular-nums ${changed ? 'motion-safe:animate-count-change' : ''}`}
    >
      {value}
    </strong>
  );
}

/** Tela de configuração da rodada de Bandeiras (componente controlado), para dentro de um `GameSheet`. */
export function FlagQuizSetup({
  catalog,
  config,
  onChange,
  difficulty,
  onDifficultyChange,
  onStart,
  exitHref = '/',
  onExit,
  focusHeadingOnMount = false,
}: FlagQuizSetupProps) {
  const [query, setQuery] = useState('');
  /** Se foi uma edição que mudou a dificuldade: ela é anunciada, por mudar longe do foco. */
  const [customizedByEdit, setCustomizedByEdit] = useState(false);
  const typesId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastItemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusHeadingOnMount) headingRef.current?.focus({ preventScroll: true });
  }, [focusHeadingOnMount]);

  const candidates = useMemo(() => filterCandidates(catalog, config), [catalog, config]);
  const poolSize = useMemo(() => selectPool(catalog, config).length, [catalog, config]);
  const counts = useMemo(() => regionCounts(catalog, config), [catalog, config]);
  const visible = useMemo(
    () => candidates.filter((c) => matchesSearch(c.name, query)),
    [candidates, query],
  );
  const excluded = useMemo(() => new Set(config.excluded), [config.excluded]);
  const blocker = startBlocker(config, poolSize);
  const roundSize = effectiveRoundSize(config, poolSize);

  const update = (patch: Partial<QuizConfig>) => {
    if (difficulty !== 'custom') setCustomizedByEdit(true);
    onChange({ ...config, ...patch });
  };

  const chooseDifficulty = (value: string) => {
    const chosen = DIFFICULTIES.find((d) => d === value);
    if (!chosen) return;
    setCustomizedByEdit(false);
    onDifficultyChange(chosen);
  };

  const toggleType = (type: QuestionType, checked: boolean) =>
    update({
      questionTypes: QUESTION_TYPES.filter((t) =>
        t === type ? checked : config.questionTypes.includes(t),
      ),
    });

  const toggleRegion = (region: Region, checked: boolean) => {
    const regions = new Set(config.regions);
    if (checked) regions.add(region);
    else regions.delete(region);
    update({ regions: REGIONS.filter((r) => regions.has(r)) });
  };

  const setExcluded = (codes: readonly string[], exclude: boolean) => {
    const next = new Set(config.excluded);
    for (const code of codes) {
      if (exclude) next.add(code);
      else next.delete(code);
    }
    update({ excluded: [...next] });
  };

  const visibleCodes = visible.map((c) => c.code);
  const groups = REGIONS.map((region) => ({
    region,
    items: visible
      .filter((c) => c.region === region)
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <ScrollHint edge="top" targetRef={headingRef} />
      <header className="flex items-center gap-3 px-4 pt-3 md:px-10 md:pt-7">
        <ExitLink href={exitHref} label="Sair do jogo" onExit={onExit} />
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none sm:text-3xl">
          Configure sua rodada
        </h1>
      </header>

      {/* A margem de rolagem cobre o rodapé fixo e os avisos de rolagem: o item que recebe o foco
          pelo teclado, ou a lista ao abrir, para na parte livre da tela. */}
      <main className="flex flex-1 flex-col gap-8 px-4 py-6 **:scroll-mt-14 **:scroll-mb-50 sm:**:scroll-mb-36 md:gap-6 md:px-10 md:pt-5">
        <div>
          <SegmentedControl
            legend="Dificuldade"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={chooseDifficulty}
          />
          <p role="status" className="sr-only">
            {customizedByEdit && `Dificuldade: ${DIFFICULTY_LABELS.custom}`}
          </p>
        </div>

        {/* Não é um `<fieldset>`: dentro de `<legend>`, o "?" entraria no nome do grupo. */}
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
                checked={config.questionTypes.includes(type)}
                onChange={(checked) => toggleType(type, checked)}
              />
            ))}
          </div>
        </div>

        <fieldset className="flex min-w-0 flex-col">
          <legend className="mb-3 text-base font-bold">Continentes</legend>
          <div className="flex flex-wrap gap-x-2 gap-y-3">
            {REGIONS.map((region) => (
              <ToggleChip
                key={region}
                label={region}
                count={counts[region]}
                checked={config.regions.includes(region)}
                onChange={(checked) => toggleRegion(region, checked)}
              />
            ))}
          </div>
        </fieldset>

        <Switch
          label="Só países soberanos"
          description="Deixa de fora territórios como Groenlândia e Aruba"
          checked={config.sovereignOnly}
          onChange={(sovereignOnly) => update({ sovereignOnly })}
        />

        <div className="grid gap-8 sm:grid-cols-2 sm:gap-4">
          <SegmentedControl
            legend="Tamanho da rodada"
            options={SIZE_OPTIONS}
            value={String(config.size)}
            onChange={(value) => update({ size: parseSize(value) })}
          />
          <SegmentedControl
            legend="Tentativas para escrever o nome"
            options={ATTEMPTS_OPTIONS}
            value={String(config.maxAttempts)}
            onChange={(value) => update({ maxAttempts: parseAttempts(value) })}
          />
        </div>

        <div ref={lastItemRef}>
          <Disclosure
            title={`Escolher bandeiras (${poolSize} de ${candidates.length})`}
            scrollOnOpen
          >
            <div className="flex flex-col gap-4">
              <SearchField
                label="Buscar bandeira"
                placeholder="Ex.: Brasil"
                value={query}
                onChange={setQuery}
              />
              <div className="flex flex-wrap gap-x-2 gap-y-3">
                <Button
                  variant="secondary"
                  disabled={visibleCodes.length === 0}
                  onClick={() => setExcluded(visibleCodes, false)}
                >
                  Incluir todas
                </Button>
                <Button
                  variant="secondary"
                  disabled={visibleCodes.length === 0}
                  onClick={() => setExcluded(visibleCodes, true)}
                >
                  Excluir todas
                </Button>
              </div>

              <div role="group" aria-label="Bandeiras" className="flex flex-col gap-6">
                {groups.length === 0 && <p className="text-muted">Nenhuma bandeira encontrada.</p>}
                {groups.map(({ region, items }) => (
                  <fieldset key={region} className="min-w-0">
                    <legend className="mb-3 text-base font-bold text-muted">{region}</legend>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {items.map((country) => (
                        <SelectableTile
                          key={country.code}
                          label={country.name}
                          imageSrc={flagUrl(country.code)}
                          checked={!excluded.has(country.code)}
                          onChange={(checked) => setExcluded([country.code], !checked)}
                        />
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            </div>
          </Disclosure>
        </div>
      </main>

      {/* Fundo liso: o conteúdo da folha rola por baixo dele. */}
      <footer className="sticky bottom-0 rounded-b-card border-t border-line bg-canvas">
        <ScrollHint edge="bottom" targetRef={lastItemRef} />
        <div className="flex flex-col items-stretch gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-10">
          {/* `aria-atomic`: o leitor de tela anuncia as frases inteiras, e não só o número que mudou. */}
          <p aria-live="polite" aria-atomic="true" className="text-base">
            {blocker ? (
              <span className="font-bold">{BLOCKER_MESSAGES[blocker]}</span>
            ) : (
              <>
                <span className="block text-muted">
                  <SummaryCount value={poolSize} />{' '}
                  {poolSize === 1 ? 'bandeira selecionada' : 'bandeiras selecionadas'}
                </span>{' '}
                <span className="block text-muted">
                  {roundSize === Infinity ? (
                    <>
                      Rodada <strong className="font-bold text-ink">infinita</strong>
                    </>
                  ) : (
                    <>
                      Rodada de <SummaryCount value={roundSize} />{' '}
                      {roundSize === 1 ? 'pergunta' : 'perguntas'}
                    </>
                  )}
                </span>
              </>
            )}
          </p>
          <Button
            aria-disabled={blocker ? true : undefined}
            onClick={blocker ? undefined : onStart}
            className="sm:min-w-48"
          >
            Começar
          </Button>
        </div>
      </footer>
    </>
  );
}
