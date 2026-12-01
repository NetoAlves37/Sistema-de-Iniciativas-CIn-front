import type { ReactNode } from 'react';

/**
 * Barra vermelha de 48 px no rodapé de um cartão ("saiba mais" do portal): texto branco em
 * caixa-alta e uma seta. É só visual: o cartão inteiro (ou o elemento que a envolve) é o
 * link ou o botão, para não haver dois alvos para a mesma ação.
 */
export function BarraAcao({ children }: { children: ReactNode }) {
  return (
    <span className="mt-auto flex h-12 items-center gap-2 bg-cin-vermelho px-6 text-[13px] font-semibold uppercase tracking-[1px] text-white transition-colors group-hover:bg-cin-vermelho-escuro">
      {children}
      <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
        →
      </span>
    </span>
  );
}
