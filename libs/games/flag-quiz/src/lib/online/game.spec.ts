import { FLAG_MATCH, FLAG_QUEUE_PATH, FLAG_TICKET_KEY } from './game';
import { playingView, questionOf } from './fake-api';

describe('FLAG_MATCH', () => {
  it('usa a fila e a chave das bandeiras', () => {
    expect(FLAG_QUEUE_PATH).toBe('/queue/flags');
    expect(FLAG_TICKET_KEY).toBe('countries:flag-quiz:match');
  });

  it('corta o texto no tamanho que a API aceita', () => {
    expect(FLAG_MATCH.prepareAction?.({ type: 'submit-text', text: 'x'.repeat(500) })).toEqual({
      type: 'submit-text',
      text: 'x'.repeat(100),
    });
    const select = { type: 'select', code: 'BR' } as const;
    expect(FLAG_MATCH.prepareAction?.(select)).toBe(select);
  });

  it('aplica as ações com as regras das bandeiras', () => {
    const question = questionOf('flag-to-name');
    const { you } = playingView(question);
    const after = FLAG_MATCH.applyLocally(you, {
      type: 'answer',
      question: 0,
      action: { type: 'select', code: question.answer.code },
    });
    expect(after.current?.answer).toMatchObject({ correct: true });
  });
});
