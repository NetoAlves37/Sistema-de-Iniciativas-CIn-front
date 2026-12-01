import type { ReactNode } from 'react';
import type { DetalheIniciativa } from '../iniciativas.types';
import { CLASSE_ROTULO_DADO, fmtPeriodo } from '../../compartilhado';
import { ROTULO_PERIODICIDADE } from '../rotulos';
import { useTipos } from '../useTipos';

function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className={CLASSE_ROTULO_DADO}>{rotulo}</dt>
      <dd className="mt-1 text-base leading-6 break-words whitespace-pre-line text-cin-preto">
        {children}
      </dd>
    </div>
  );
}

/** Período no formato "dd/mm/aaaa a dd/mm/aaaa, das HH:mm às HH:mm". */
function formatarPeriodo(d: Pick<DetalheIniciativa, 'inicio' | 'fim' | 'horaInicio' | 'horaFim'>): string {
  const dias = fmtPeriodo(d.inicio, d.fim);
  return d.horaInicio && d.horaFim ? `${dias}, das ${d.horaInicio} às ${d.horaFim}` : dias;
}

interface DadosIniciativaProps {
  iniciativa: DetalheIniciativa;
  /**
   * Omite título e descrições, quando a página já os mostra em "Sobre a iniciativa"
   * (o detalhe). Sem isso, a lista traz todos os campos.
   */
  semTextos?: boolean;
}

/** Lista somente leitura com os campos da iniciativa: rótulo em caixa-alta e valor abaixo. */
export function DadosIniciativa({ iniciativa: d, semTextos = false }: DadosIniciativaProps) {
  const { visual } = useTipos();
  return (
    <dl className="grid grid-cols-1 gap-y-5">
      <Campo rotulo="Tipo">{visual(d.tipo).nome}</Campo>
      {!semTextos && <Campo rotulo="Título">{d.titulo}</Campo>}
      <Campo rotulo="Quantidade de participantes">
        {d.participantes || '—'}
        {d.participantes > 0 && <span> pessoas</span>}
      </Campo>
      {!semTextos && <Campo rotulo="Descrição resumida">{d.resumo || '—'}</Campo>}
      {!semTextos && <Campo rotulo="Descrição detalhada">{d.detalhe || '—'}</Campo>}
      <Campo rotulo="Período">{formatarPeriodo(d)}</Campo>
      <Campo rotulo="Periodicidade">{ROTULO_PERIODICIDADE[d.periodicidade]}</Campo>
      <Campo rotulo="Espaço utilizado">{d.espaco || '—'}</Campo>
      <Campo rotulo="Organizadores">{d.organizadores || '—'}</Campo>
      <Campo rotulo="Membros">{d.membros || '—'}</Campo>
      <Campo rotulo="Votação geral">
        {d.comVotacao ? 'Sim' : 'Não: segue direto para o comitê ao fim das sugestões'}
      </Campo>
    </dl>
  );
}
