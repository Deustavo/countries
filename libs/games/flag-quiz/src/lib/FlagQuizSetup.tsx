'use client';

import { flagUrl, type Region } from '@countries/countries';
import {
  Button,
  SearchField,
  SegmentedControl,
  SelectableTile,
  Switch,
  ToggleChip,
} from '@countries/ui';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  canStart,
  effectiveRoundSize,
  filterCandidates,
  matchesSearch,
  MIN_POOL_SIZE,
  type QuizConfig,
  regionCounts,
  REGIONS,
  ROUND_SIZE_OPTIONS,
  type RoundSizeOption,
  selectPool,
} from './config';
import type { QuizCountry } from './round';

export type FlagQuizSetupProps = {
  catalog: readonly QuizCountry[];
  config: QuizConfig;
  onChange: (config: QuizConfig) => void;
  /** Chamado ao acionar "Começar", só quando o conjunto tem bandeiras suficientes. */
  onStart: () => void;
  /** Para onde o botão "×" (sair) leva. */
  exitHref?: string;
  /** Leva o foco ao título ao montar (ao voltar do resultado). */
  focusHeadingOnMount?: boolean;
};

const SIZE_OPTIONS = ROUND_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: size === 'all' ? 'Todas' : String(size),
}));

function parseSize(value: string): RoundSizeOption {
  return ROUND_SIZE_OPTIONS.find((s) => String(s) === value) ?? 10;
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** Tela de configuração da rodada de Bandeiras (componente controlado). */
export function FlagQuizSetup({
  catalog,
  config,
  onChange,
  onStart,
  exitHref = '/',
  focusHeadingOnMount = false,
}: FlagQuizSetupProps) {
  const [query, setQuery] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusHeadingOnMount) headingRef.current?.focus();
  }, [focusHeadingOnMount]);

  const candidates = useMemo(() => filterCandidates(catalog, config), [catalog, config]);
  const poolSize = useMemo(() => selectPool(catalog, config).length, [catalog, config]);
  const counts = useMemo(() => regionCounts(catalog, config), [catalog, config]);
  const visible = useMemo(
    () => candidates.filter((c) => matchesSearch(c.name, query)),
    [candidates, query],
  );
  const excluded = useMemo(() => new Set(config.excluded), [config.excluded]);
  const ready = canStart(poolSize);
  const roundSize = effectiveRoundSize(config, poolSize);

  const update = (patch: Partial<QuizConfig>) => onChange({ ...config, ...patch });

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
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 pt-6">
        <a
          href={exitHref}
          aria-label="Sair do jogo"
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-3xl leading-none text-muted hover:bg-canvas focus-visible:outline-4 focus-visible:outline-brand"
        >
          <span aria-hidden="true">×</span>
        </a>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-extrabold outline-none sm:text-3xl"
        >
          Configure sua rodada
        </h1>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8">
        <fieldset className="flex min-w-0 flex-col">
          <legend className="mb-3 text-base font-bold">Continentes</legend>
          <div className="flex flex-wrap gap-2">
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
          legend="Tamanho da rodada"
          options={SIZE_OPTIONS}
          value={String(config.size)}
          onChange={(value) => update({ size: parseSize(value) })}
        />

        <details className="group rounded-card border-2 border-line">
          <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-card px-4 py-3 text-base font-bold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand">
            <span>
              Escolher bandeiras ({poolSize} de {candidates.length})
            </span>
            <span
              aria-hidden="true"
              className="text-muted motion-safe:transition-transform group-open:rotate-180"
            >
              ▾
            </span>
          </summary>

          <div className="flex flex-col gap-4 border-t-2 border-line p-4">
            <SearchField
              label="Buscar bandeira"
              placeholder="Ex.: Brasil"
              value={query}
              onChange={setQuery}
            />
            <div className="flex flex-wrap gap-2">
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
                  <legend className="mb-3 text-sm font-extrabold tracking-wide text-muted uppercase">
                    {region}
                  </legend>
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
        </details>
      </main>

      <footer className="sticky bottom-0 border-t-2 border-line bg-surface">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-stretch gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className="text-base font-bold">
            {ready
              ? `${plural(poolSize, 'bandeira selecionada', 'bandeiras selecionadas')} · Rodada de ${plural(roundSize, 'pergunta', 'perguntas')}`
              : `Selecione pelo menos ${MIN_POOL_SIZE} bandeiras para começar`}
          </p>
          <Button
            aria-disabled={ready ? undefined : true}
            onClick={ready ? onStart : undefined}
            className="sm:min-w-48"
          >
            Começar
          </Button>
        </div>
      </footer>
    </div>
  );
}
