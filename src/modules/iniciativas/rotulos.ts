import type { Periodicidade, StatusIniciativa } from './iniciativas.types';

export const STATUS_ORDEM: StatusIniciativa[] = [
  'EM_ANDAMENTO',
  'EM_VOTACAO',
  'EM_ANALISE',
  'APROVADA',
  'REPROVADA',
];

export const PERIODICIDADES: Periodicidade[] = [
  'EVENTO_UNICO',
  'DIARIA',
  'SEMANAL',
  'QUINZENAL',
  'MENSAL',
];

export const ROTULO_STATUS: Record<StatusIniciativa, string> = {
  EM_ANDAMENTO: 'Em andamento',
  EM_VOTACAO: 'Em votação',
  EM_ANALISE: 'Em análise',
  APROVADA: 'Aprovada',
  REPROVADA: 'Reprovada',
};

export const ROTULO_PERIODICIDADE: Record<Periodicidade, string> = {
  EVENTO_UNICO: 'Evento único',
  DIARIA: 'Diária',
  SEMANAL: 'Semanal',
  QUINZENAL: 'Quinzenal',
  MENSAL: 'Mensal',
};

/**
 * Classes Tailwind por status: texto na cor do status e fundo com a mesma cor a 12%
 * (contraste ≥ 4,5:1). As variáveis `--st-*` estão em `src/index.css`, com o modo escuro.
 */
// Classes escritas por extenso: o Tailwind só gera o que encontra literalmente no código.
export const CLASSE_STATUS: Record<StatusIniciativa, string> = {
  EM_ANDAMENTO:
    'text-[var(--st-andamento)] bg-[color-mix(in_srgb,var(--st-andamento)_12%,transparent)]',
  EM_VOTACAO: 'text-[var(--st-votacao)] bg-[color-mix(in_srgb,var(--st-votacao)_12%,transparent)]',
  EM_ANALISE: 'text-[var(--st-analise)] bg-[color-mix(in_srgb,var(--st-analise)_12%,transparent)]',
  APROVADA: 'text-[var(--st-aprovada)] bg-[color-mix(in_srgb,var(--st-aprovada)_12%,transparent)]',
  REPROVADA:
    'text-[var(--st-reprovada)] bg-[color-mix(in_srgb,var(--st-reprovada)_12%,transparent)]',
};
