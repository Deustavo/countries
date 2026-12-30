/**
 * Tema do site. O atributo `data-theme` de `<html>` é a fonte de verdade na página;
 * o `localStorage` só guarda a escolha entre visitas.
 *
 * Sem `'use client'`: o layout do app (Server Component) lê `themeInitScript` daqui.
 */
export type Theme = 'dark' | 'light';

export const DEFAULT_THEME: Theme = 'dark';
export const THEME_STORAGE_KEY = 'countries:theme';

/** Converte um valor guardado em tema; ausente ou desconhecido vira o padrão. */
export function parseTheme(raw: string | null | undefined): Theme {
  return raw === 'light' || raw === 'dark' ? raw : DEFAULT_THEME;
}

/** Tema guardado no navegador. Nunca lança, mesmo com o armazenamento bloqueado. */
export function loadTheme(): Theme {
  try {
    return parseTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return DEFAULT_THEME;
  }
}

/** Guarda a escolha. Com o armazenamento bloqueado, ela vale só até recarregar. */
export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sem armazenamento: o tema já mudou na página, só não será lembrado.
  }
}

const listeners = new Set<() => void>();

/** Tema em uso na página. */
export function getTheme(): Theme {
  return parseTheme(document.documentElement.dataset['theme']);
}

/** Troca o tema da página e avisa quem se inscreveu com `subscribeTheme`. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset['theme'] = theme;
  for (const listener of listeners) listener();
}

/** Avisa quando `applyTheme` for chamado. Devolve a função que cancela a inscrição. */
export function subscribeTheme(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

/** Script inline para o `<head>`: aplica o tema guardado antes da primeira pintura. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
