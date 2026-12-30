/** Situação da pergunta "Escrever o nome", para o aviso junto ao campo. */
export type AttemptsSituation = {
  /** Tentativas que ainda restam; `Infinity` se não há limite. */
  left: number;
  /** Se já houve algum nome errado nesta pergunta. */
  missed: boolean;
  /** Se o nome no campo é o que acabou de ser recusado: o texto não mudou desde o envio. */
  rejected: boolean;
  /** Se a pergunta já foi respondida. */
  answered: boolean;
};

/** Aviso de quantas tentativas restam; vazio depois da resposta. Nunca traz o nome do país. */
export function attemptsHint({ left, missed, rejected, answered }: AttemptsSituation): string {
  if (answered) return '';
  if (left === Infinity)
    return rejected ? 'Nome errado. Tente de novo' : 'Você tem tentativas infinitas';
  const attempts = `${left} ${left === 1 ? 'tentativa' : 'tentativas'}`;
  if (!missed) return `Você tem ${attempts}`;
  const remaining = `${left === 1 ? 'Resta' : 'Restam'} ${attempts}`;
  return rejected ? `Nome errado. ${remaining}` : remaining;
}
