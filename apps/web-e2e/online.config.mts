import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

/**
 * Partidas de verdade, com a API do repositório `countries-api`: `npm run e2e:online`. Fica fora do
 * `nx e2e`, que não pode depender do outro repositório.
 *
 * `COUNTRIES_API_DIR`: pasta da API (padrão: ao lado desta). `BASE_URL`: site já aberto.
 */
const root = resolve(import.meta.dirname, '../..');
const apiDir = resolve(root, process.env['COUNTRIES_API_DIR'] ?? '../countries-api');
const baseURL = process.env['BASE_URL'] ?? 'http://127.0.0.1:3000';

export default defineConfig({
  testDir: './online',
  // A fila é uma só para todo mundo: dois arquivos ao mesmo tempo formariam dupla entre si.
  workers: 1,
  fullyParallel: false,
  outputDir: '../../dist/.playwright/apps/web-e2e/online',
  // Uma partida inteira até o tempo acabar.
  timeout: 170_000,
  expect: { timeout: 10_000 },
  use: { baseURL, contextOptions: { reducedMotion: 'reduce' } },
  webServer: [
    {
      command: 'npm run dev',
      cwd: apiDir,
      url: 'http://localhost:8787/health',
      reuseExistingServer: true,
    },
    { command: 'npx nx run web:dev', cwd: root, url: baseURL, reuseExistingServer: true },
  ],
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
