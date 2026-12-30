import type { ReactNode } from 'react';
import { cx } from '../cx';

export type TicketProps = {
  /** Lado do picote, onde fica o canhoto. */
  tear: 'left' | 'bottom';
  /** Conteúdo do canhoto. Sem ele, o bilhete é uma peça só, sem picote. */
  stub?: ReactNode;
  /** Se o canhoto está separado do corpo. É decorativo: o estado precisa existir também em texto. */
  detached?: boolean;
  stubClassName?: string;
  /** Classes do corpo. */
  className?: string;
  children: ReactNode;
};

/**
 * Bilhete com canhoto (uso interno das opções de resposta), para dentro de um botão `flex` sem borda
 * nem fundo. As máscaras ficam só nas camadas decorativas de `ticket.css`: no botão, elas
 * cortariam o contorno de foco. As cores vêm de `--ticket-line` e `--ticket-fill`, sempre opacas.
 */
export function Ticket({
  tear,
  stub,
  detached = false,
  stubClassName,
  className,
  children,
}: TicketProps) {
  const hasStub = stub !== undefined;
  const side = tear === 'left' ? 'ticket-left' : 'ticket-bottom';
  const part = cx('ticket-part', side, detached && 'ticket-detached');

  return (
    <span className={cx('flex min-w-0 flex-1', tear === 'left' ? 'flex-row' : 'flex-col-reverse')}>
      {hasStub && (
        <span
          aria-hidden="true"
          data-ticket-stub={detached ? 'detached' : 'attached'}
          className={cx(part, 'ticket-stub flex shrink-0 items-center', stubClassName)}
        >
          {stub}
        </span>
      )}
      <span
        className={cx(
          hasStub ? cx(part, 'ticket-body') : 'ticket-part ticket-whole',
          'flex min-w-0 flex-1',
          className,
        )}
      >
        {children}
      </span>
    </span>
  );
}
