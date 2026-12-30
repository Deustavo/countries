import { cx } from '../cx';

export type StampProps = {
  tone: 'success' | 'danger';
  title: string;
  detail?: string;
  /** Posição do carimbo, definida por quem usa. */
  className?: string;
};

/** Carimbo decorativo: a informação dele também precisa existir em texto acessível. */
export function Stamp({ tone, title, detail, className }: StampProps) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'pointer-events-none inline-block w-max max-w-52 -rotate-13 rounded-xl border-5 border-double border-current bg-canvas/94 px-4 py-2.5 short:px-3 short:py-1 short:text-base text-center text-xl leading-tight font-bold text-balance motion-safe:animate-stamp md:max-w-64 md:text-[1.625rem]',
        tone === 'success' ? 'text-success-ink' : 'text-danger-ink',
        className,
      )}
    >
      {title}
      {detail && <small className="mt-1 block text-[0.9375rem] font-semibold">{detail}</small>}
    </span>
  );
}
