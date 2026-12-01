import { Plus } from 'lucide-react';
import type { Transicao } from '../iniciativas.types';
import { CLASSE_FOCO, fmtInstante } from '../../compartilhado';
import { ROTULO_STATUS } from '../rotulos';

/** Linha do tempo de status, recolhida por padrão. Mais recente primeiro. */
export function HistoricoStatus({ transicoes }: { transicoes: Transicao[] }) {
  const ordenadas = [...transicoes].sort(
    (a, b) => new Date(b.ocorreuEm).getTime() - new Date(a.ocorreuEm).getTime(),
  );

  return (
    <details className="group border-y border-cin-fio">
      <summary
        className={`flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-cin-preto [&::-webkit-details-marker]:hidden ${CLASSE_FOCO}`}
      >
        <span>Histórico de status ({ordenadas.length})</span>
        <Plus
          className="h-4 w-4 shrink-0 text-cin-texto transition-transform group-open:rotate-45"
          aria-hidden="true"
        />
      </summary>
      <ol className="space-y-4 pb-6">
        {ordenadas.map((t) => (
          <li
            key={t.id}
            className="grid grid-cols-1 gap-x-6 gap-y-1 text-[15px] leading-6 text-cin-texto md:grid-cols-[160px_1fr]"
          >
            <time dateTime={t.ocorreuEm} className="text-sm text-cin-meta">
              {fmtInstante(t.ocorreuEm)}
            </time>
            <span>
              {t.de && t.de !== t.para ? `${ROTULO_STATUS[t.de]} para ` : ''}
              <strong className="font-semibold text-cin-preto">{ROTULO_STATUS[t.para]}</strong>.{' '}
              {t.nota} <span className="text-cin-meta">({t.por})</span>
              {t.justificativa && (
                <span className="mt-1 block">Justificativa: {t.justificativa}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}
