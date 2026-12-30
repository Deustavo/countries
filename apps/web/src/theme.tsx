'use client';

import {
  applyTheme,
  DEFAULT_THEME,
  getTheme,
  loadTheme,
  saveTheme,
  subscribeTheme,
  type Theme,
  ThemeToggle,
} from '@countries/ui';
import { useLayoutEffect, useSyncExternalStore } from 'react';

/** Botão que liga e desliga o tema escuro e guarda a escolha no navegador. */
export function ThemeSwitcher({ className }: { className?: string }) {
  // O servidor não conhece a escolha: renderiza o padrão e o cliente corrige ao hidratar.
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => DEFAULT_THEME);

  function change(dark: boolean) {
    const next: Theme = dark ? 'dark' : 'light';
    applyTheme(next);
    saveTheme(next);
  }

  return <ThemeToggle dark={theme === 'dark'} onChange={change} className={className} />;
}

/**
 * Reaplica o tema guardado ao montar. Em desenvolvimento, o Strict Mode devolve `<html>`
 * aos atributos do JSX e apaga o que o script do layout fez; em produção não muda nada.
 */
export function ThemeSync() {
  useLayoutEffect(() => applyTheme(loadTheme()), []);
  return null;
}
