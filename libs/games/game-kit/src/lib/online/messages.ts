/** Textos do modo online que valem para todos os jogos. Os de cada jogo (regras, revisão) ficam nele. */
import type { StateReason } from './match-client';
import type { FinishReason, MatchOutcome } from './protocol';

const numbers = new Intl.NumberFormat('pt-BR', { useGrouping: 'always' });

export function formatPoints(points: number): string {
  return `${numbers.format(points)} ${points === 1 ? 'ponto' : 'pontos'}`;
}

export function outcomeTitle(outcome: MatchOutcome): string {
  return { win: 'Você venceu!', lose: 'Você perdeu', draw: 'Empate!' }[outcome];
}

/** Por que a partida acabou; nada quando os dois terminaram. */
export function finishMessage(reason: FinishReason, outcome: MatchOutcome): string | undefined {
  if (reason === 'time') return 'O tempo acabou.';
  if (reason === 'abandoned')
    return outcome === 'win' ? 'O adversário abandonou a partida.' : 'Você abandonou a partida.';
  return undefined;
}

/** Aviso de cada motivo para não haver partida, e o que o botão principal faz. */
export function unavailableText(reason: StateReason): {
  title: string;
  text: string;
  action: 'retry' | 'reload';
} {
  switch (reason) {
    case 'rate-limited':
      return {
        title: 'Muitas tentativas',
        text: 'Espere um minuto antes de tentar de novo.',
        action: 'retry',
      };
    case 'outdated-client':
      return {
        title: 'O jogo foi atualizado',
        text: 'Recarregue a página para jogar online.',
        action: 'reload',
      };
    case 'replaced':
      return {
        title: 'Partida aberta em outra aba',
        text: 'Continue por lá. Tentar de novo aqui procura outro adversário.',
        action: 'retry',
      };
    case 'unavailable':
      return {
        title: 'Modo online indisponível',
        text: 'Não foi possível falar com o servidor das partidas. Jogar sozinho continua funcionando.',
        action: 'retry',
      };
  }
}

/** Textos das telas de espera, da partida e do resultado. */
export const ONLINE_TEXTS = {
  searching: 'Procurando adversário',
  slowSearch: 'Há pouca gente jogando agora. Você pode esperar mais um pouco ou jogar sozinho.',
  found: 'Adversário encontrado',
  foundText: 'A partida já vai começar.',
  resuming: 'Voltando à partida',
  resumingText: 'O tempo dela continua correndo.',
  exhausted: 'Ninguém apareceu',
  exhaustedText: 'Não há outra pessoa procurando partida agora.',
  searchAgain: 'Procurar de novo',
  solo: 'Jogar sozinho',
  cancel: 'Cancelar',
  leave: 'Sair',
  home: 'Voltar ao início',
  retry: 'Tentar de novo',
  reload: 'Recarregar a página',
  searchTime: 'Tempo de espera',
  startsIn: 'A partida começa em',
  exitMatch: 'Sair da partida',
  yourProgress: 'Seu progresso',
  youAt: 'Você:',
  youFinished: 'Você terminou',
  reconnecting: 'Reconectando…',
  confirmExitTitle: 'Abandonar a partida?',
  confirmExitText: 'O seu adversário vence, e o tempo continua correndo enquanto você decide.',
  keepPlaying: 'Continuar jogando',
  abandon: 'Abandonar partida',
  waitingTitle: 'Você terminou!',
  waitingText: 'O resultado aparece quando o adversário terminar ou o tempo acabar.',
  searchAnother: 'Procurar outra partida',
} as const;

/** "3 de 10": posição do jogador na partida. */
export function matchPosition(index: number, total: number): string {
  return `${index + 1} de ${total}`;
}
