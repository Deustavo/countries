import { useId } from 'react';
import { cx } from '../cx';
import { ROSETTE_EXTENT, rosettePaths } from './rosette';

export type GuillocheProps = {
  /** `crest`: uma rosácea na cor do texto. `page`: duas, nas cores do papel. */
  variant: 'crest' | 'page';
  className?: string;
};

/** Raio em que a rosácea e a espessura da linha cabem inteiras no viewBox de 200. */
const CREST_PATHS = rosettePaths(100, 100, Math.floor(99 / ROSETTE_EXTENT));
const PAGE_PATHS = rosettePaths(300, 380, 330);

/** Linhas decorativas de papel de segurança. */
export function Guilloche({ variant, className }: GuillocheProps) {
  // `useId` também funciona em Server Components: não precisa de 'use client'.
  const rosetteId = useId();

  if (variant === 'crest') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        className={cx('pointer-events-none', className)}
      >
        {CREST_PATHS.map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 760"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={cx('pointer-events-none', className)}
    >
      <defs>
        <g id={rosetteId} stroke="currentColor">
          {PAGE_PATHS.map((path) => (
            // A espessura não cresce quando o papel é alto e o desenho é ampliado.
            <path key={path} d={path} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </defs>
      {/* Opacidade no grupo, e não nas linhas: nos cruzamentos ela não se soma, e o
          contraste do texto por cima continua garantido. */}
      <g opacity={0.33}>
        <use href={`#${rosetteId}`} className="text-guilloche-a" />
        <use href={`#${rosetteId}`} x={600} className="text-guilloche-b" />
      </g>
    </svg>
  );
}
