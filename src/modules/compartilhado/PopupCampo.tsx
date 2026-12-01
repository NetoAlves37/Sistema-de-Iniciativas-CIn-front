import { type ReactNode, type RefObject, useEffect, useRef } from 'react';

interface PopupCampoProps {
  aberto: boolean;
  /** Fecha o popup; `devolverFoco` leva o foco de volta ao botão que o abriu (Esc). */
  aoFechar: (devolverFoco: boolean) => void;
  /** Elemento que contém o campo e o botão: clicar fora dele fecha o popup. */
  ancora: RefObject<HTMLElement | null>;
  rotulo: string;
  children: ReactNode;
}

/**
 * Painel que abre abaixo de um campo (calendário, lista de horários). Fica dentro do campo,
 * sem portal, para funcionar também dentro de diálogos modais. Esc ou clique fora fecham.
 * O atributo `data-popup-campo` permite que um diálogo ignore o Esc que pertence ao popup.
 */
export function PopupCampo({ aberto, aoFechar, ancora, rotulo, children }: PopupCampoProps) {
  const fechar = useRef(aoFechar);
  useEffect(() => {
    fechar.current = aoFechar;
  });

  useEffect(() => {
    if (!aberto) return;
    const aoClicar = (e: MouseEvent) => {
      if (ancora.current && !ancora.current.contains(e.target as Node)) fechar.current(false);
    };
    document.addEventListener('mousedown', aoClicar);
    return () => document.removeEventListener('mousedown', aoClicar);
  }, [aberto, ancora]);

  if (!aberto) return null;
  return (
    <div
      role="dialog"
      aria-label={rotulo}
      data-popup-campo=""
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          fechar.current(true);
        }
      }}
      className="absolute left-0 top-full z-50 mt-1 rounded-lg border border-cin-borda-campo bg-cin-superficie p-2 text-cin-preto shadow-lg"
    >
      {children}
    </div>
  );
}
