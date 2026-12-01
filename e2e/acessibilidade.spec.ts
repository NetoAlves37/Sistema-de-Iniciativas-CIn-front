import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';
import { entrar, garantirTipo, submeter } from './apoio';

/**
 * Auditoria de acessibilidade (RNF-02) num navegador real, com o axe-core.
 *
 * O `vitest-axe` dos testes de unidade roda em jsdom, que não calcula estilo nem contraste.
 * Aqui o axe roda no Chromium, com o CSS aplicado, nos temas claro e escuro, e cobre as regras
 * WCAG 2.0/2.1 nível A e AA, inclusive `color-contrast`.
 *
 * O axe-core vem do `vitest-axe` (já é dependência do projeto), injetado na página como script.
 * O tema escuro é o da classe `.dark` na raiz (`@custom-variant dark` em `src/index.css`).
 *
 * Fora do alcance de um teste automático (fica no roteiro manual): leitor de tela e uso só
 * com teclado em todos os fluxos.
 */
const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const REGRAS_WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

type Tema = 'claro' | 'escuro';

interface Violacao {
  id: string;
  impact: string | null;
  help: string;
  nodes: Array<{ target: string[]; failureSummary?: string }>;
}

async function aplicarTema(pagina: Page, tema: Tema): Promise<void> {
  await pagina.evaluate((escuro) => {
    document.documentElement.classList.toggle('dark', escuro);
  }, tema === 'escuro');
}

/** Roda o axe na página atual e devolve as violações num texto legível (vazio = sem violações). */
async function auditar(pagina: Page): Promise<string> {
  if (!(await pagina.evaluate(() => 'axe' in window))) {
    await pagina.addScriptTag({ path: AXE });
  }
  const violacoes = await pagina.evaluate(async (tags) => {
    const axe = (window as unknown as { axe: { run: (...args: unknown[]) => Promise<{ violations: unknown }> } }).axe;
    const resultado = await axe.run(document, { runOnly: { type: 'tag', values: tags } });
    return resultado.violations;
  }, REGRAS_WCAG) as Violacao[];

  return violacoes
    .map(
      (v) =>
        `- ${v.id} (${v.impact}): ${v.help}\n` +
        v.nodes
          .slice(0, 5)
          .map((n) => `    ${n.target.join(' ')}${n.failureSummary ? ` → ${n.failureSummary.split('\n').slice(1).join(' ').trim()}` : ''}`)
          .join('\n'),
    )
    .join('\n');
}

/** Espera a página terminar de carregar os dados (sem "Carregando…" visível). */
async function aguardarCarregar(pagina: Page): Promise<void> {
  await pagina.waitForLoadState('networkidle');
  await expect(pagina.getByText('Carregando…')).toHaveCount(0, { timeout: 15_000 });
}

test.describe.configure({ mode: 'serial' });

test('tela de login sem violações WCAG A/AA (claro e escuro)', async ({ page }) => {
  await page.goto('');
  await expect(page.getByRole('button', { name: /entrar/i })).toBeVisible();
  for (const tema of ['claro', 'escuro'] as const) {
    await aplicarTema(page, tema);
    expect(await auditar(page), `tema ${tema}`).toBe('');
  }
});

test('telas logadas sem violações WCAG A/AA (claro e escuro)', async ({ browser }) => {
  // Uma iniciativa para o detalhe e as listas não ficarem só no estado vazio.
  await garantirTipo(browser, 'Evento', '#F7AE85');
  const carla = await entrar(browser, 'carla');
  const id = await submeter(carla, {
    titulo: `Acessibilidade ${Date.now().toString(36)}`,
    tipo: 'Evento',
    comVotacao: false,
  });

  const rotas: Array<[string, string]> = [
    ['inicio', 'Início'],
    ['iniciativas/nova', 'Submeter iniciativa'],
    [`iniciativas/${id}`, 'Detalhe da iniciativa'],
    [`iniciativas/${id}/editar`, 'Editar iniciativa'],
    ['minhas', 'Minhas iniciativas'],
    ['aprovadas', 'Aprovadas'],
    ['calendario', 'Calendário'],
    ['analise', 'Fila do comitê'],
    ['tipos-iniciativa', 'Tipos de iniciativa'],
    ['privacidade', 'Privacidade'],
  ];

  const falhas: string[] = [];
  for (const [rota, nome] of rotas) {
    await carla.goto(rota);
    await aguardarCarregar(carla);
    for (const tema of ['claro', 'escuro'] as const) {
      await aplicarTema(carla, tema);
      const relatorio = await auditar(carla);
      if (relatorio) falhas.push(`## ${nome} (/${rota}), tema ${tema}\n${relatorio}`);
    }
  }
  expect(falhas.join('\n\n'), 'violações de acessibilidade').toBe('');
});

test('navegação só com teclado: o foco chega ao menu e é visível', async ({ browser }) => {
  const ana = await entrar(browser, 'ana');
  await ana.goto('inicio');
  await aguardarCarregar(ana);

  // A partir do topo, o Tab percorre elementos interativos e o foco sempre tem contorno visível.
  await ana.locator('body').focus();
  const vistos = new Set<string>();
  for (let i = 0; i < 15; i += 1) {
    await ana.keyboard.press('Tab');
    const foco = await ana.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const estilo = getComputedStyle(el);
      const contorno =
        (estilo.outlineStyle !== 'none' && parseFloat(estilo.outlineWidth) > 0) ||
        estilo.boxShadow !== 'none';
      return { rotulo: `${el.tagName} ${el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30) ?? ''}`, contorno };
    });
    expect(foco, `Tab nº ${i + 1} deixou o foco no body`).not.toBeNull();
    if (!foco) break;
    expect(foco.contorno, `foco sem indicação visível em "${foco.rotulo}"`).toBe(true);
    vistos.add(foco.rotulo);
  }
  expect(vistos.size).toBeGreaterThan(3);
});
