import {
  applyTheme,
  getTheme,
  loadTheme,
  parseTheme,
  saveTheme,
  subscribeTheme,
  THEME_STORAGE_KEY,
  themeInitScript,
} from './theme';

/** Simula um navegador que bloqueia o armazenamento local. */
function blockStorage() {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('bloqueado', 'SecurityError');
  });
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});
afterEach(() => vi.restoreAllMocks());

describe('parseTheme', () => {
  it('aceita os temas conhecidos', () => {
    expect(parseTheme('light')).toBe('light');
    expect(parseTheme('dark')).toBe('dark');
  });

  it.each([null, undefined, '', 'azul', 'LIGHT'])('%o vira o escuro', (raw) => {
    expect(parseTheme(raw)).toBe('dark');
  });
});

describe('loadTheme e saveTheme', () => {
  it('sem nada guardado, é o escuro', () => {
    expect(loadTheme()).toBe('dark');
  });

  it('lembra o tema guardado', () => {
    saveTheme('light');
    expect(loadTheme()).toBe('light');
  });

  it('não lançam com o armazenamento bloqueado', () => {
    blockStorage();
    expect(loadTheme()).toBe('dark');
    expect(() => saveTheme('light')).not.toThrow();
  });
});

describe('applyTheme', () => {
  it('muda o atributo de <html>', () => {
    expect(getTheme()).toBe('dark');
    applyTheme('light');
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(getTheme()).toBe('light');
  });

  it('avisa os inscritos até cancelarem', () => {
    const callback = vi.fn();
    const unsubscribe = subscribeTheme(callback);
    applyTheme('light');
    expect(callback).toHaveBeenCalledOnce();
    unsubscribe();
    applyTheme('dark');
    expect(callback).toHaveBeenCalledOnce();
  });
});

describe('themeInitScript', () => {
  // O mesmo atributo que o servidor envia no HTML.
  beforeEach(() => document.documentElement.setAttribute('data-theme', 'dark'));
  // eslint-disable-next-line no-new-func -- executa o script como o navegador faria
  const run = () => new Function(themeInitScript)();

  it('aplica o claro guardado', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    run();
    expect(getTheme()).toBe('light');
  });

  it('mantém o escuro sem valor ou com valor inválido', () => {
    run();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    localStorage.setItem(THEME_STORAGE_KEY, 'azul');
    run();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('não lança com o armazenamento bloqueado', () => {
    blockStorage();
    expect(run).not.toThrow();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });
});
