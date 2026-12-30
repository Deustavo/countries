import { getCountry } from '@countries/countries';
import { feedbackMessage } from './feedback-message';
import type { Question, QuizCountry } from './round';
import type { AnswerResponse } from './round-state';

const country = (code: string): QuizCountry => {
  const found = getCountry(code);
  if (!found) throw new Error(`país desconhecido: ${code}`);
  return found;
};
const [RO, TD, NL, KE] = ['RO', 'TD', 'NL', 'KE'].map(country);
const options = [RO, TD, NL, KE];

const message = (question: Question, correct: boolean, response: AnswerResponse) =>
  feedbackMessage({ question, correct, response, review: [] });

describe('feedbackMessage', () => {
  it('escolher o país: o erro mostra o nome correto', () => {
    const question: Question = { type: 'flag-to-name', answer: RO, options };
    expect(message(question, true, { selectedCode: 'RO' })).toBeUndefined();
    expect(message(question, false, { selectedCode: 'TD' })).toBe('Resposta correta: Romênia');
  });

  it('escolher a bandeira: o erro mostra o país da bandeira escolhida', () => {
    const question: Question = { type: 'name-to-flag', answer: RO, options };
    expect(message(question, true, { selectedCode: 'RO' })).toBeUndefined();
    expect(message(question, false, { selectedCode: 'TD' })).toBe('Você escolheu: Chade');
  });

  it('escrever: mostra o nome do jogo no erro e no acerto com outro nome', () => {
    const question: Question = { type: 'type-name', answer: NL };
    expect(message(question, true, { text: 'paises baixos' })).toBeUndefined();
    expect(message(question, true, { text: 'Holanda' })).toBe('No jogo: Países Baixos');
    expect(message(question, false, { text: 'China' })).toBe('Resposta correta: Países Baixos');
    expect(message(question, false, { text: '' })).toBe('Resposta correta: Países Baixos');
  });

  it('escrever em inglês: mostra o nome do jogo, menos quando é igual nos dois idiomas', () => {
    const typed = (code: string, text: string) =>
      message({ type: 'type-name', answer: country(code) }, true, { text });
    expect(typed('DE', 'germany')).toBe('No jogo: Alemanha');
    expect(typed('AR', 'Argentina')).toBeUndefined();
  });

  it('pares: conta os erros no singular e no plural', () => {
    const question: Question = { type: 'match-pairs', answer: RO, flags: options, names: options };
    expect(message(question, true, { mistakes: 0 })).toBeUndefined();
    expect(message(question, false, { mistakes: 1 })).toBe('Você errou 1 ligação');
    expect(message(question, false, { mistakes: 2 })).toBe('Você errou 2 ligações');
  });
});
