import type { PoolConfig, PoolCountry } from './pool';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';
/** `custom`: o usuário editou as opções por conta própria. */
export type Difficulty = DifficultyLevel | 'custom';

/** O que é lembrado: a dificuldade marcada e os últimos ajustes feitos à mão, se houver. */
export type GameSettings<C extends PoolConfig> = {
  difficulty: Difficulty;
  custom: C | null;
};

/** Dificuldades na ordem de exibição. */
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard', 'custom'];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Fácil',
  medium: 'Médio',
  hard: 'Difícil',
  custom: 'Customizado',
};

/** A primeira visita, em qualquer jogo. */
export const DEFAULT_SETTINGS: GameSettings<never> = { difficulty: 'easy', custom: null };

const codes = (...lines: string[]) => lines.flatMap((line) => line.split(' '));

/** Países mais conhecidos pelo público brasileiro. */
export const EASY_CODES: readonly string[] = codes(
  'AR BO BR CA CL CO CU EC JM MX PE PY US UY VE',
  'AT BE CH DE DK ES FI FR GB GR HR IE IT NL NO PL PT RU SE UA',
  'AE CN IL IN JP KR SA TH TR VN',
  'AO CM EG GH KE MA MZ NG SN ZA',
  'AU NZ',
);

/** O que o médio acrescenta ao fácil: países menos conhecidos e algumas ilhas e territórios. */
export const MEDIUM_EXTRA_CODES: readonly string[] = codes(
  'BB BS BZ CR DO GL GT GY HN HT NI PA PR SR SV TT',
  'AL BA BG BY CY CZ EE GB-ENG GB-SCT GB-WLS HU IS LT LU LV MC MD ME MK MT RO RS SI SK VA',
  'AF AM AZ BD GE HK ID IQ IR JO KH KP KW KZ LA LB LK MM MN MV MY NP PH PK PS QA SG SY TW UZ',
  'BW CD CG CI CV DZ ET GA GN LR LY MG ML MU NA RW SC SD SO TG TN TZ UG ZM ZW',
  'FJ PG TO WS',
);

/** Países de cada nível; o difícil não tem lista porque usa o catálogo inteiro do jogo. */
const LEVELS: Record<
  DifficultyLevel,
  { included?: ReadonlySet<string>; maxAttempts: PoolConfig['maxAttempts'] }
> = {
  easy: { included: new Set(EASY_CODES), maxAttempts: 3 },
  medium: { included: new Set([...EASY_CODES, ...MEDIUM_EXTRA_CODES]), maxAttempts: 2 },
  hard: { maxAttempts: 1 },
};

/**
 * Níveis de um jogo. O que o nível não define (tudo, menos países e tentativas) vem de `defaults`, a
 * configuração padrão do jogo.
 */
export function createLevels<C extends PoolConfig>(defaults: C) {
  /** Configuração completa de um nível. */
  function levelConfig(level: DifficultyLevel, catalog: readonly PoolCountry[]): C {
    const { included, maxAttempts } = LEVELS[level];
    return {
      ...defaults,
      excluded: included ? catalog.map((c) => c.code).filter((code) => !included.has(code)) : [],
      maxAttempts,
    };
  }

  /** Configuração em uso: a do nível marcado ou os ajustes do usuário. */
  function activeConfig(
    { difficulty, custom }: GameSettings<C>,
    catalog: readonly PoolCountry[],
  ): C {
    return difficulty === 'custom' ? (custom ?? defaults) : levelConfig(difficulty, catalog);
  }

  /**
   * Marca uma dificuldade, sem perder os ajustes do usuário. "Customizado" os traz de volta; se não
   * houver nenhum, parte da configuração em uso.
   */
  function selectDifficulty(
    settings: GameSettings<C>,
    difficulty: Difficulty,
    catalog: readonly PoolCountry[],
  ): GameSettings<C> {
    if (difficulty !== 'custom') return { ...settings, difficulty };
    return { difficulty, custom: settings.custom ?? activeConfig(settings, catalog) };
  }

  return { levelConfig, activeConfig, selectDifficulty };
}

/** Uma opção editada à mão vira "Customizado", mesmo que fique igual à de um nível. */
export function customize<C extends PoolConfig>(config: C): GameSettings<C> {
  return { difficulty: 'custom', custom: config };
}
