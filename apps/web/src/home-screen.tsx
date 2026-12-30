'use client';

import { cx, screenMotion, useScreenClosed } from '@countries/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

const LeaveContext = createContext<(href: string) => void>(() => undefined);

/**
 * Tela da página inicial. Ao sair por um `LeaveLink`, tudo desce junto, como a folha do jogo, e só
 * depois a outra página abre. Corta o que está fora da tela, para o movimento não criar rolagem.
 */
export function HomeScreen({ children }: { children: ReactNode }) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  /** Para onde ir quando a tela terminar de descer; enquanto existe, ela está saindo. */
  const [leavingTo, setLeavingTo] = useState<string | null>(null);
  const closing = leavingTo !== null;

  const onClosed = useCallback(() => {
    if (leavingTo !== null) router.push(leavingTo);
  }, [router, leavingTo]);
  useScreenClosed(ref, closing, onClosed);

  // Ao voltar pelo navegador, a página pode reaparecer como ficou, com tudo embaixo.
  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) setLeavingTo(null);
    }
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  return (
    <LeaveContext value={setLeavingTo}>
      <div className="overflow-clip">
        <div
          ref={ref}
          data-home-screen=""
          inert={closing}
          className={cx('min-h-dvh', screenMotion(closing))}
        >
          {children}
        </div>
      </div>
    </LeaveContext>
  );
}

/** Link que espera a página inicial descer. Abrir em outra aba continua com o navegador. */
export function LeaveLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const leave = useContext(LeaveContext);
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        leave(href);
      }}
    />
  );
}
