import type { ReactNode } from 'react';
import { CLASSE_FOCO } from './estilos';

export interface AbaFiltro {
  chave: string;
  rotulo: ReactNode;
  ativa: boolean;
  aoEscolher: () => void;
}

/**
 * Abas de filtro: texto de 13 px em caixa-alta, a ativa em vermelho com sublinhado de 3 px e
 * um fio cinza embaixo de todas. São botões com `aria-pressed` dentro de um grupo rotulado
 * (filtram a lista na mesma tela, não trocam de painel).
 */
export function AbasFiltro({ rotulo, abas }: { rotulo: string; abas: AbaFiltro[] }) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      className="flex gap-6 overflow-x-auto border-b border-cin-fio md:gap-8"
    >
      {abas.map((aba) => (
        <button
          key={aba.chave}
          type="button"
          aria-pressed={aba.ativa}
          onClick={aba.aoEscolher}
          className={`-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b-[3px] bg-transparent pb-3 pt-1 text-[13px] font-semibold uppercase tracking-[1px] ${CLASSE_FOCO} ${
            aba.ativa
              ? 'border-cin-vermelho-texto text-cin-vermelho-texto'
              : 'border-transparent text-cin-texto hover:text-cin-preto'
          }`}
        >
          {aba.rotulo}
        </button>
      ))}
    </div>
  );
}
