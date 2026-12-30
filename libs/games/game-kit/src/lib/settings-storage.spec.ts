import { DEFAULT_SETTINGS } from './difficulty';
import { DEFAULT_POOL_CONFIG } from './pool';
import { type ConfigStorage, createSettingsStorage } from './settings-storage';

function memoryStorage(): ConfigStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const parseOwn = (data: Record<string, unknown>) => ({
  color: typeof data.color === 'string' ? data.color : 'azul',
});
const one = createSettingsStorage({ key: 'jogo-1', version: 1, parseOwn });
const two = createSettingsStorage({ key: 'jogo-2', version: 2, flatVersions: [1], parseOwn });
const custom = { ...DEFAULT_POOL_CONFIG, color: 'verde', excluded: ['BR'] };
const known = new Set(['BR']);

describe('gravação da configuração', () => {
  it('cada jogo tem a própria chave', () => {
    const storage = memoryStorage();
    one.saveSettings(storage, { difficulty: 'hard', custom });
    expect(JSON.parse(storage.data.get('jogo-1')!)).toEqual({
      version: 1,
      difficulty: 'hard',
      custom,
    });
    expect(one.loadSettings(storage, known)).toEqual({ difficulty: 'hard', custom });
    expect(one.loadDifficulty(storage)).toBe('hard');
    expect(two.loadDifficulty(storage)).toBe('easy');
  });

  it('só lê campos na raiz nas versões que o jogo declara', () => {
    const flat = JSON.stringify({ version: 1, ...custom });
    expect(two.parseStoredSettings(flat, known)).toEqual({ difficulty: 'custom', custom });
    // No outro jogo, a 1 é a versão atual: sem `custom`, vale o padrão.
    expect(one.parseStoredSettings(flat, known)).toEqual(DEFAULT_SETTINGS);
  });

  it('campo inválido volta ao padrão, sem perder os outros', () => {
    const raw = JSON.stringify({
      version: 1,
      difficulty: 'custom',
      custom: { ...custom, size: 7, regions: [], color: 3, excluded: ['BR', 'XX'] },
    });
    expect(one.parseStoredSettings(raw, known).custom).toEqual({ ...custom, color: 'azul' });
  });
});
