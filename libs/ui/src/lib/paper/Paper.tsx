import type { ComponentPropsWithRef } from 'react';
import { cx } from '../cx';
import { Guilloche } from '../guilloche/Guilloche';

export type PaperProps = ComponentPropsWithRef<'div'> & {
  /** Página dupla: mostra a dobra central a partir de `md`. */
  spread?: boolean;
};

/**
 * Folha de papel: dentro dela, os tokens de cor valem os do papel nos dois temas.
 *
 * A raiz não corta o conteúdo, para um filho `sticky` acompanhar a rolagem da página: só a
 * camada decorativa tem `overflow-hidden`. `isolate` mantém essa camada, de z negativo,
 * acima do fundo da folha e atrás de qualquer filho.
 */
export function Paper({ spread = false, className, children, ...props }: PaperProps) {
  return (
    <div
      {...props}
      data-surface="paper"
      className={cx('relative isolate rounded-card bg-surface ring-1 ring-line', className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 -z-10 size-full overflow-hidden rounded-[inherit] bg-linear-110 from-paper-a via-paper-b via-48% to-paper-c"
      >
        {spread && (
          <div className="absolute inset-y-0 left-1/2 hidden w-13 -translate-x-1/2 bg-linear-90 from-transparent via-ink/18 to-transparent md:block" />
        )}
        {/* Altura limitada: numa folha muito longa, o desenho não fica gigante nem muda de
            tamanho quando uma seção abre. */}
        <Guilloche variant="page" className="absolute top-0 left-0 h-full max-h-256 w-full" />
      </div>
      {children}
    </div>
  );
}
