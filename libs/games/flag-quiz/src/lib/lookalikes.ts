/**
 * `near-identical`: só mudam o tom ou a proporção. `detail`: um brasão, estrelas ou a ordem das
 * cores as diferencia.
 */
export type LookalikeKind = 'near-identical' | 'detail';

export type LookalikeGroup = { kind: LookalikeKind; codes: readonly string[] };

/** Quais grupos contam: todos ou só os de bandeiras quase idênticas. */
export type LookalikeScope = 'all' | 'near-identical';

const group = (kind: LookalikeKind, codes: string): LookalikeGroup => ({
  kind,
  codes: codes.split(' '),
});

/** Grupos de bandeiras parecidas, feitos à mão. Uma bandeira pode estar em mais de um. */
export const LOOKALIKE_GROUPS: readonly LookalikeGroup[] = [
  group('near-identical', 'RO TD'),
  group('near-identical', 'ID MC'),
  group('near-identical', 'NL LU'),
  group('detail', 'ID MC SG'),
  group('detail', 'NL LU PY'),
  group('detail', 'EG IQ YE'),
  group('detail', 'AU NZ CK'),
  group('detail', 'HN SV NI'),
  group('detail', 'SI SK RU'),
  group('detail', 'CO EC VE'),
  group('detail', 'SN ML GN'),
  group('detail', 'IE CI'),
  group('detail', 'IT MX'),
  group('detail', 'JO PS EH'),
  group('detail', 'QA BH'),
  // Territórios com o pavilhão britânico azul: só muda o brasão.
  group('detail', 'AI FK GS KY MS PN SH TC VG'),
];

/** Se dois países diferentes têm bandeiras parecidas, ou seja, se dividem um grupo. */
export function areLookalikes(a: string, b: string, scope: LookalikeScope = 'all'): boolean {
  return (
    a !== b &&
    LOOKALIKE_GROUPS.some(
      ({ kind, codes }) =>
        (scope === 'all' || kind === scope) && codes.includes(a) && codes.includes(b),
    )
  );
}
