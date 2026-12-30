import { cx, screenMotion, useScreenClosed } from '@countries/ui';
import { type ReactNode, useRef } from 'react';

export type GlobeScreenProps = {
  /** Faz a tela descer; enquanto isso, ela não responde a nada. */
  closing?: boolean;
  /** Chamado quando a tela terminou de descer (na hora, com movimento reduzido). */
  onClosed?: () => void;
  children: ReactNode;
};

/**
 * Tela da pergunta no globo: ocupa exatamente a altura da tela, sobre o fundo do site, e sobe e desce
 * como a folha dos outros jogos. Em pé, é uma coluna; com o celular deitado (`flat`), o globo fica à
 * direita, com a altura toda.
 */
export function GlobeScreen({ closing = false, onClosed, children }: GlobeScreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScreenClosed(ref, closing, onClosed);
  return (
    <div className="overflow-clip">
      <div
        ref={ref}
        data-globe-screen=""
        inert={closing}
        className={cx(
          'relative flex h-dvh flex-col overflow-clip',
          'flat:grid flat:grid-cols-[17rem_minmax(0,1fr)] flat:grid-rows-[auto_minmax(0,1fr)_auto]',
          'motion-safe:starting:[translate:0_100%]',
          screenMotion(closing),
        )}
      >
        {children}
      </div>
    </div>
  );
}
