import { attemptsHint } from './attempts-hint';

const base = { left: 3, missed: false, rejected: false, answered: false };
const missed = { ...base, missed: true };

describe('attemptsHint', () => {
  it.each([
    ['sem erros', base, 'Você tem 3 tentativas'],
    ['sem erros, no singular', { ...base, left: 1 }, 'Você tem 1 tentativa'],
    ['depois de errar', { ...missed, left: 2, rejected: true }, 'Nome errado. Restam 2 tentativas'],
    [
      'depois de errar, no singular',
      { ...missed, left: 1, rejected: true },
      'Nome errado. Resta 1 tentativa',
    ],
    ['texto mudado depois de errar', { ...missed, left: 2 }, 'Restam 2 tentativas'],
    ['texto mudado, no singular', { ...missed, left: 1 }, 'Resta 1 tentativa'],
    ['sem limite', { ...base, left: Infinity }, 'Você tem tentativas infinitas'],
    [
      'sem limite, depois de errar',
      { ...missed, left: Infinity, rejected: true },
      'Nome errado. Tente de novo',
    ],
    [
      'sem limite, texto mudado depois de errar',
      { ...missed, left: Infinity },
      'Você tem tentativas infinitas',
    ],
    ['respondida sem erros', { ...base, answered: true }, ''],
    ['respondida depois de errar', { ...missed, left: 0, rejected: true, answered: true }, ''],
  ])('%s', (_, situation, expected) => {
    expect(attemptsHint(situation)).toBe(expected);
  });
});
