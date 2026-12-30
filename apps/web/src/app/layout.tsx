import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = {
  title: 'Países — jogos para aprender o mundo',
  description: 'Jogos curtos para aprender bandeiras e países do mundo.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
