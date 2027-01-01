'use client';

import { formatPoints, type OnlineQuestionProps } from '@countries/game-kit/online';
import { useEffect, useMemo, useRef, useState } from 'react';
import { loadWorld, WORLD_URL } from '../Globe';
import { GlobeRound, type OpenRoundState } from '../GlobeRound';
import { GlobeScreen } from '../GlobeScreen';
import { type AnswerRecord, type Pick, type RoundAction, roundReducer } from '../round-state';
import type { MapAction, MapCurrentQuestion, Target } from './protocol';

export type MapOnlineQuestionProps = OnlineQuestionProps<MapCurrentQuestion, Target, MapAction> & {
  /** Países do conjunto da partida: ganham marcador no globo quando minúsculos. */
  codes: readonly string[];
  worldUrl?: string;
};

/** País selecionado, à espera de confirmação, e em que pergunta. */
type Selection = Pick & { time: number; index: number };

/** Nomes das áreas do globo, tirados do mapa (`world.json`) que o globo também usa. */
function useWorldNames(worldUrl: string) {
  const [names, setNames] = useState<Readonly<Record<string, string>>>();
  useEffect(() => {
    let live = true;
    // Se o mapa falhar, o globo mostra o erro; os nomes ficam com o que foi tocado.
    loadWorld(worldUrl).then(
      (file) => live && setNames(file.names),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [worldUrl]);
  return names;
}

type RoundInput = {
  index: number;
  target: Target;
  results: readonly boolean[];
  misses: readonly Pick[];
  attemptsLeft: number;
  answer: MapCurrentQuestion['answer'];
  selected?: Selection;
};

/**
 * A pergunta atual no formato da rodada do jogo sozinho, para o `GlobeRound`. Ele lê a pergunta pela
 * posição (`questions[index]`, `answers[index]`): as anteriores só ocupam o lugar e não aparecem, porque
 * o cabeçalho é o da partida.
 */
function roundState({
  index,
  target,
  results,
  misses,
  attemptsLeft,
  answer,
  selected,
}: RoundInput): OpenRoundState {
  const earlier = Array.from({ length: index }, (_, i): AnswerRecord => ({
    country: target,
    correct: results[i] ?? false,
    misses: [],
    gaveUp: false,
  }));
  const open = {
    questions: Array.from({ length: index + 1 }, () => target),
    index,
    maxAttempts: misses.length + attemptsLeft,
    misses: [...misses],
  };
  if (answer)
    return {
      ...open,
      status: 'feedback',
      answers: [
        ...earlier,
        { country: target, correct: answer.correct, gaveUp: answer.gaveUp, misses: [...misses] },
      ],
    };
  return { ...open, status: 'answering', answers: earlier, selected };
}

/**
 * Pergunta da partida online do mapa: o globo do jogo sozinho (`GlobeScreen` + `GlobeRound`), com a
 * bandeira e o nome. Tocar seleciona, e trocar não gasta tentativa: a seleção fica só aqui. Só a
 * resposta confirmada (pelo botão ou por um novo toque depois de `CONFIRM_DELAY`) sai, como `guess`; a
 * correção aparece na hora (`applyLocally`), e os pontos, quando a API responde.
 */
export function MapOnlineQuestion({
  index,
  current,
  you,
  header,
  paused,
  closing,
  onClosed,
  onAction,
  onContinue,
  onExit,
  codes,
  worldUrl = WORLD_URL,
}: MapOnlineQuestionProps) {
  const worldNames = useWorldNames(worldUrl);
  /** Nomes dos países tocados, caso o mapa ainda não tenha chegado aqui (vêm do mesmo mapa). */
  const tapped = useRef(new Map<string, string>());
  const [selection, setSelection] = useState<Selection>();
  const { target, misses, answer, attemptsLeft, points } = current;

  // A visão da API chega inteira a cada mensagem: o estado só muda quando muda o que ele mostra, para
  // o globo não repetir o voo até a resposta.
  const missKey = misses.join(',');
  const resultKey = you.results.join(',');
  const selected =
    selection && selection.index === index && !answer && !misses.includes(selection.code)
      ? selection
      : undefined;
  const round = useMemo(() => {
    const name = (code: string) => worldNames?.[code] ?? tapped.current.get(code) ?? code;
    return roundState({
      index,
      target,
      results: resultKey ? resultKey.split(',').map((r) => r === 'true') : [],
      misses: missKey ? missKey.split(',').map((code) => ({ code, name: name(code) })) : [],
      attemptsLeft,
      answer,
      selected,
    });
    // `target` e `answer` mudam de objeto a cada mensagem; valem pelo conteúdo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    index,
    target.code,
    target.name,
    resultKey,
    missKey,
    attemptsLeft,
    answer?.correct,
    answer?.gaveUp,
    selected,
    worldNames,
  ]);

  const dispatch = (action: Extract<RoundAction, { type: 'tap' | 'confirm' | 'give-up' }>) => {
    if (paused || round.status !== 'answering') return;
    if (action.type === 'give-up') {
      setSelection(undefined);
      onAction({ type: 'give-up' });
      return;
    }
    if (action.type === 'tap') tapped.current.set(action.area.code, action.area.name);
    const next = roundReducer(round, action);
    if (next === round) return;
    if (next.status === 'answering' && next.misses.length === round.misses.length) {
      // Só trocou a seleção.
      setSelection(next.selected && { ...next.selected, index });
      return;
    }
    // Confirmou: a resposta é o país que estava selecionado.
    setSelection(undefined);
    if (round.selected) onAction({ type: 'guess', code: round.selected.code });
  };

  return (
    <GlobeScreen closing={closing} onClosed={onClosed}>
      <GlobeRound
        state={round}
        dispatch={dispatch}
        codes={codes}
        prompt="both"
        endless={false}
        header={header}
        feedbackExtra={answer?.correct && points ? `+${formatPoints(points)}` : undefined}
        onContinue={() => {
          if (!paused) onContinue();
        }}
        onFinish={() => undefined}
        onExit={onExit}
        worldUrl={worldUrl}
      />
    </GlobeScreen>
  );
}
