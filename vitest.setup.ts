import '@testing-library/jest-dom/vitest'

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// vitest-axe: `expect(await axe(container)).toHaveNoViolations()` nos testes de página.
import * as axeMatchers from 'vitest-axe/matchers';
import { expect } from 'vitest';

expect.extend(axeMatchers);

// Tipos de iniciativa: são um cadastro carregado do backend. Os testes partem dos três tipos
// de antes (Extensão, Pesquisa, Evento) já carregados, sem chamar a API.
// O import é dinâmico de propósito: um import estático aqui carregaria o `useTipos` com o
// `tipos.api` real antes do `vi.mock('./tipos.api')` do arquivo de teste, e o mock não pegaria.
import { beforeEach } from 'vitest';
import { TIPOS_DE_TESTE } from './src/modules/iniciativas/tipos.fixtures';

beforeEach(async () => {
  const { semearTipos } = await import('./src/modules/iniciativas/useTipos');
  semearTipos(TIPOS_DE_TESTE);
});
