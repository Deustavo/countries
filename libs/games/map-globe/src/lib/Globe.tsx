'use client';

import { Button, cx } from '@countries/ui';
import {
  type KeyboardEvent,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { AreaState } from './colors';
import type { WorldFile } from './geo';
import type { GlobeScene } from './globe-scene';

/** Endereço do mapa, gerado por `tools/scripts/generate-globe.ts`. */
export const WORLD_URL = '/globe/world.json';

export type GlobeHandle = {
  /** Mostra a resposta acima do que cobre o pé do globo (`covered`, em px). */
  flyTo: (code: string, covered: number) => void;
  /** Garante que o país não fique sob o que cobre o pé do globo. */
  uncover: (code: string, covered: number) => void;
  resetZoom: () => void;
};

export type GlobeProps = {
  worldUrl?: string;
  /** Países do conjunto: podem ser tocados mesmo quando minúsculos. */
  codes: readonly string[];
  states: ReadonlyMap<string, AreaState>;
  onPick: (area: { code: string; name: string }, time: number) => void;
  /** Se o globo está na tela e aceita toques. */
  onReadyChange?: (ready: boolean) => void;
  ref?: Ref<GlobeHandle>;
};

declare global {
  interface Window {
    /** Ligado pelos testes e2e antes de abrir a página: só então a cena fica em `__globe`. */
    __exposeGlobe?: boolean;
    __globe?: GlobeScene;
  }
}

const worlds = new Map<string, Promise<WorldFile>>();

/**
 * O mapa (`world.json`), baixado uma vez por endereço e guardado: o globo, a pré-carga e quem precisa
 * dos nomes usam o mesmo. Se falhar, é esquecido, para "Tentar de novo" baixar outra vez.
 */
export function loadWorld(worldUrl: string = WORLD_URL): Promise<WorldFile> {
  let world = worlds.get(worldUrl);
  if (!world) {
    world = fetch(worldUrl).then((response) => {
      if (!response.ok) throw new Error(`Mapa indisponível (${response.status})`);
      return response.json() as Promise<WorldFile>;
    });
    worlds.set(worldUrl, world);
    world.catch(() => worlds.delete(worldUrl));
  }
  return world;
}

/**
 * Começa a baixar o three.js (`globe-scene`) e o mapa antes de o globo montar (ex.: na contagem da
 * partida online). Falhas ficam para o globo mostrar, quando montar.
 */
export function preloadGlobe(worldUrl: string = WORLD_URL): void {
  import('./globe-scene').catch(() => undefined);
  loadWorld(worldUrl).catch(() => undefined);
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Globe({
  worldUrl = WORLD_URL,
  codes,
  states,
  onPick,
  onReadyChange,
  ref,
}: GlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<GlobeScene>(undefined);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  /** Cada tentativa usa um `<canvas>` novo: um que falhou não volta a desenhar. */
  const [attempt, setAttempt] = useState(0);
  /** A mira aparece ao usar o teclado, também se o foco chegou com o mouse. */
  const [keyboard, setKeyboard] = useState(false);

  // A cena vive mais que um render: lê sempre a versão atual do que pode mudar.
  const latest = useRef({ onPick, codes, states });
  useEffect(() => {
    latest.current = { onPick, codes, states };
  });

  useEffect(() => {
    const abort = new AbortController();
    const fail = (error?: unknown) => {
      if (abort.signal.aborted) return;
      if (error) console.error(error);
      setStatus('error');
    };
    (async () => {
      try {
        // three.js só é baixado aqui (ou antes, por `preloadGlobe`), e não com a página.
        const [{ GlobeScene }, file] = await Promise.all([
          import('./globe-scene'),
          loadWorld(worldUrl),
        ]);
        if (abort.signal.aborted || !canvasRef.current) return;
        const scene = new GlobeScene(canvasRef.current, file, {
          markerCodes: new Set(latest.current.codes),
          reducedMotion,
          onPick: (area, time) => latest.current.onPick(area, time),
          onLost: fail,
        });
        sceneRef.current = scene;
        scene.setStates(latest.current.states);
        if (window.__exposeGlobe) window.__globe = scene;
        setStatus('ready');
      } catch (error) {
        fail(error);
      }
    })();
    return () => {
      abort.abort();
      sceneRef.current?.dispose();
      sceneRef.current = undefined;
    };
  }, [worldUrl, attempt]);

  useEffect(() => onReadyChange?.(status === 'ready'), [onReadyChange, status]);

  useEffect(() => sceneRef.current?.setStates(states), [states]);

  useImperativeHandle(
    ref,
    () => ({
      flyTo: (code, covered) => sceneRef.current?.flyTo(code, covered),
      uncover: (code, covered) => sceneRef.current?.uncover(code, covered),
      resetZoom: () => sceneRef.current?.resetZoom(),
    }),
    [],
  );

  const onKeyDown = (event: KeyboardEvent) => {
    const scene = sceneRef.current;
    if (!scene || event.ctrlKey || event.metaKey || event.altKey) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => scene.turn(-1, 0),
      ArrowRight: () => scene.turn(1, 0),
      ArrowUp: () => scene.turn(0, 1),
      ArrowDown: () => scene.turn(0, -1),
      '+': () => scene.zoomBy(0.7),
      '=': () => scene.zoomBy(0.7),
      '-': () => scene.zoomBy(1 / 0.7),
      // Mantido pressionado, selecionaria e logo confirmaria o país.
      Enter: () => !event.repeat && scene.pickCenter(event.timeStamp),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    setKeyboard(true);
    action();
  };

  return (
    <div className="relative size-full" data-globe={status}>
      <canvas
        key={attempt}
        ref={canvasRef}
        tabIndex={status === 'ready' ? 0 : -1}
        role="application"
        aria-label="Globo terrestre"
        aria-description="As setas giram, mais e menos dão zoom. Enter seleciona o país sob a mira do centro e, de novo, confirma."
        onKeyDown={onKeyDown}
        onPointerDown={() => setKeyboard(false)}
        className={cx(
          'peer absolute inset-0 size-full cursor-grab touch-none rounded-card select-none',
          'focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-brand',
          status !== 'ready' && 'invisible',
        )}
      />
      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute top-1/2 left-1/2 hidden size-5 -translate-1/2 rounded-full border-3 border-white ring-2 ring-black/60 peer-focus-visible:block',
          keyboard && 'peer-focus:block',
        )}
      />
      {status === 'loading' && (
        <p role="status" className="absolute inset-0 grid place-items-center p-6 text-center">
          Carregando o globo…
        </p>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-auto p-4 text-center">
          <p role="alert" className="max-w-md">
            <strong className="block text-xl">Não foi possível mostrar o globo</strong>
            Confira a conexão. Se o problema continuar, o navegador pode não ter suporte a 3D.
          </p>
          <Button
            onClick={() => {
              setStatus('loading');
              setAttempt(attempt + 1);
            }}
          >
            Tentar de novo
          </Button>
        </div>
      )}
      {status === 'ready' && (
        <div className="absolute top-1 right-3 flex flex-col gap-3">
          <Button
            variant="secondary"
            shape="square"
            aria-label="Aproximar"
            onClick={() => sceneRef.current?.zoomBy(0.6)}
          >
            <ZoomIcon plus />
          </Button>
          <Button
            variant="secondary"
            shape="square"
            aria-label="Afastar"
            onClick={() => sceneRef.current?.zoomBy(1 / 0.6)}
          >
            <ZoomIcon />
          </Button>
        </div>
      )}
    </div>
  );
}

function ZoomIcon({ plus = false }: { plus?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6">
      <path
        d={plus ? 'M12 4v16M4 12h16' : 'M4 12h16'}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
