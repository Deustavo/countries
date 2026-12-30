import { DEFAULT_THEME, themeInitScript } from '@countries/ui';
import type { Metadata } from 'next';
import { pageTitle, siteName } from '../site';
import { ThemeSync } from '../theme';
import './global.css';

export const metadata: Metadata = {
  // As páginas dos jogos declaram só o próprio título; o nome do site entra pelo `template`.
  title: { default: siteName, template: pageTitle('%s') },
  description: 'Jogos curtos para aprender bandeiras e países do mundo.',
  applicationName: siteName,
  openGraph: { siteName, locale: 'pt_BR', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: o script abaixo pode trocar o data-theme antes da hidratação.
    <html lang="pt-BR" data-theme={DEFAULT_THEME} suppressHydrationWarning>
      <head>
        {/* Aplica o tema guardado antes da primeira pintura, para não piscar o outro. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
