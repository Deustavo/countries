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
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { DIFFICULTIES, type Difficulty, DIFFICULTY_LABELS } from './difficulty';
import { ExitLink } from './GameSheet';
import {
  DEFAULT_POOL_CONFIG,
  effectiveRoundSize,
  filterCandidates,
  MAX_ATTEMPTS_OPTIONS,
  type MaxAttemptsOption,
  MIN_POOL_SIZE,
  type PoolConfig,
  type PoolCountry,
  regionCounts,
  REGIONS,
  ROUND_SIZE_OPTIONS,
  type RoundSizeOption,
  selectPool,
} from './pool';
import { matchesSearch } from './search';

/** Como a tela chama o que é escolhido: "bandeiras" ou "países". */
export type SetupWords = {
  one: string;
  many: string;
  gender: 'feminine' | 'masculine';
  /** Título das tentativas (ex.: "Tentativas por pergunta"). */
  attempts: string;
};

export type RoundSetupProps<C extends PoolConfig> = {
  catalog: readonly PoolCountry[];
  config: C;
  /** Chamado a cada opção editada à mão; quem controla a tela passa a dificuldade para `custom`. */
  onChange: (config: C) => void;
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
  words: SetupWords;
  /** O que mais impede a rodada, além da falta de países, que é avisada antes. */
  blockerMessage?: string;
  /** Controles próprios do jogo, nas básicas, logo depois da dificuldade; editam a configuração com `update`. */
  children?: (update: (patch: Partial<C>) => void) => ReactNode;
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
  return MAX_ATTEMPTS_OPTIONS.find((n) => String(n) === value) ?? DEFAULT_POOL_CONFIG.maxAttempts;
}

function parseSize(value: string): RoundSizeOption {
  return ROUND_SIZE_OPTIONS.find((s) => String(s) === value) ?? DEFAULT_POOL_CONFIG.size;
}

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

/** Tela de configuração da rodada, igual em todos os jogos (componente controlado), para dentro de um `GameSheet`. */
export function RoundSetup<C extends PoolConfig>({
  catalog,
  config,
  onChange,
  difficulty,
  onDifficultyChange,
  onStart,
  exitHref = '/',
  onExit,
  focusHeadingOnMount = false,
  words,
  blockerMessage,
  children,
}: RoundSetupProps<C>) {
  const [query, setQuery] = useState('');
  /** Se foi uma edição que mudou a dificuldade: ela é anunciada, por mudar longe do foco. */
  const [customizedByEdit, setCustomizedByEdit] = useState(false);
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
  const blocker =
    poolSize < MIN_POOL_SIZE
      ? `Selecione pelo menos ${MIN_POOL_SIZE} ${words.many} para começar`
      : blockerMessage;
  /** Terminação das palavras que concordam: "Incluir todas", "Incluir todos". */
  const ending = words.gender === 'feminine' ? 'a' : 'o';
  /** Se já faltavam países ao abrir a tela: o que resolve isso está nas avançadas, que abrem junto. */
  const [startsBlocked] = useState(poolSize < MIN_POOL_SIZE);
  const roundSize = effectiveRoundSize(config, poolSize);

  const update = (patch: Partial<C> | Partial<PoolConfig>) => {
    if (difficulty !== 'custom') setCustomizedByEdit(true);
    onChange({ ...config, ...patch });
  };

  const chooseDifficulty = (value: string) => {
    const chosen = DIFFICULTIES.find((d) => d === value);
    if (!chosen) return;
    setCustomizedByEdit(false);
    onDifficultyChange(chosen);
  };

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

        {children?.(update)}

        <SegmentedControl
          legend="Tamanho da rodada"
          options={SIZE_OPTIONS}
          value={String(config.size)}
          onChange={(value) => update({ size: parseSize(value) })}
        />

        <div ref={lastItemRef}>
          <Disclosure title="Configurações avançadas" defaultOpen={startsBlocked} scrollOnOpen>
            <div className="flex flex-col gap-8 md:gap-6">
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

              <SegmentedControl
                legend={words.attempts}
                options={ATTEMPTS_OPTIONS}
                value={String(config.maxAttempts)}
                onChange={(value) => update({ maxAttempts: parseAttempts(value) })}
              />

              <Disclosure
                title={`Escolher ${words.many} (${poolSize} de ${candidates.length})`}
                scrollOnOpen
              >
                <div className="flex flex-col gap-4">
                  <SearchField
                    label={`Buscar ${words.one}`}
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
                      Incluir tod{ending}s
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={visibleCodes.length === 0}
                      onClick={() => setExcluded(visibleCodes, true)}
                    >
                      Excluir tod{ending}s
                    </Button>
                  </div>

                  <div
                    role="group"
                    aria-label={words.many[0].toUpperCase() + words.many.slice(1)}
                    className="flex flex-col gap-6"
                  >
                    {groups.length === 0 && (
                      <p className="text-muted">
                        {`${words.gender === 'feminine' ? 'Nenhuma' : 'Nenhum'} ${words.one} encontrad${ending}.`}
                      </p>
                    )}
                    {groups.map(({ region, items }) => (
                      <fieldset key={region} className="min-w-0">
                        <legend className="mb-3 text-base font-bold text-muted">{region}</legend>
                        {/* A margem negativa dá aos nomes longos, em telas de 320 px, a largura que as
                            duas seções recolhíveis tiram. */}
                        <div className="-mx-2 grid grid-cols-2 gap-3 sm:mx-0 sm:grid-cols-4">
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
              <span className="font-bold">{blocker}</span>
            ) : (
              <>
                <span className="block text-muted">
                  <SummaryCount value={poolSize} />{' '}
                  {poolSize === 1
                    ? `${words.one} selecionad${ending}`
                    : `${words.many} selecionad${ending}s`}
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
