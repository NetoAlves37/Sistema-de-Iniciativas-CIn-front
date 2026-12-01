import type { StatusIniciativa } from '../iniciativas.types';
import { CLASSE_STATUS, ROTULO_STATUS } from '../rotulos';

/** Etiqueta de status: translúcida, na cor do status (contraste ≥ 4,5:1). */
export function StatusBadge({ status }: { status: StatusIniciativa }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-[2px] px-2 py-1 text-[11px] font-semibold uppercase leading-none tracking-[1px] ${CLASSE_STATUS[status]}`}
    >
      {ROTULO_STATUS[status]}
    </span>
  );
}
