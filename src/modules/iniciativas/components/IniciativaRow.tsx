import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { linkDetalhe } from '../../../utils/enums';
import type { ResumoIniciativa } from '../iniciativas.types';
import { CLASSE_FOCO, CLASSE_ROTULO_DADO, restanteAte } from '../../compartilhado';
import { BarraPositivos, MiniVotos, percentualPositivos } from '../../votacao';
import { StatusBadge } from './StatusBadge';
import { TipoChip } from './TipoChip';

interface IniciativaRowProps {
  iniciativa: ResumoIniciativa;
  /** Posição no ranking (mostra "1º", "2º"...). */
  rank?: number;
  mostrarStatus?: boolean;
  /** Mostra a mini barra de % positivos e os votos (ou "Sem votação"). */
  mostrarVotos?: boolean;
  /** Mostra "N sugestões" (iniciativas em refinamento). */
  mostrarSugestoes?: boolean;
  /** Rótulo do prazo, por exemplo "Encerra em" ou "Sugestões até". Usa `prazoAtual`. */
  rotuloPrazo?: string;
  /** Etiquetas extras junto ao tipo (como "Você é o autor"). */
  extra?: ReactNode;
  /** Coluna de data com rótulo (por exemplo, "Chegou ao comitê"). */
  data?: { rotulo: string; valor: string };
  /** Texto da pílula à direita (por exemplo, "Analisar"). É visual: a linha inteira é o link. */
  acao?: string;
  /** Instante de referência do prazo (injetável nos testes). */
  agora?: number;
}

/** Linha de lista de iniciativas (fila de análise). Toda a linha é um link. */
export function IniciativaRow({
  iniciativa,
  rank,
  mostrarStatus,
  mostrarVotos,
  mostrarSugestoes,
  rotuloPrazo,
  extra,
  data,
  acao,
  agora,
}: IniciativaRowProps) {
  const restante = rotuloPrazo ? restanteAte(iniciativa.prazoAtual, agora) : null;
  const { likes, dislikes } = iniciativa.votos;

  return (
    <Link
      to={linkDetalhe(iniciativa.id)}
      className={`group grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4 px-2 py-6 hover:bg-cin-cinza-suave md:grid-cols-[auto_minmax(0,1fr)_200px_160px_auto] md:px-4 ${CLASSE_FOCO}`}
    >
      <span className="w-8 text-lg font-light text-cin-vermelho-texto">{rank ? `${rank}º` : ''}</span>

      <span className="min-w-0">
        <span className="block text-base font-semibold text-cin-vermelho-texto">
          {iniciativa.titulo}
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-2 text-sm text-cin-texto">
          <TipoChip tipo={iniciativa.tipo} />
          {mostrarStatus && <StatusBadge status={iniciativa.status} />}
          {extra}
          <span>{iniciativa.autor.nome}</span>
          {mostrarSugestoes && <span>{iniciativa.sugestoesCicloAtual} sugestões</span>}
          {restante && (
            <span>
              {rotuloPrazo} <strong className="font-semibold text-cin-preto">{restante}</strong>
            </span>
          )}
        </span>
        <span className="mt-2 block text-sm text-cin-texto">{iniciativa.resumo}</span>
      </span>

      {mostrarVotos && (
        <span className="col-start-2 md:col-start-auto">
          {iniciativa.comVotacao ? (
            <span className="block max-w-[200px]">
              <BarraPositivos percentual={percentualPositivos(likes, dislikes)} fina />
              <span className="mt-2 block">
                <MiniVotos likes={likes} dislikes={dislikes} />
              </span>
            </span>
          ) : (
            <span className="inline-block rounded-[2px] bg-cin-cinza px-2 py-1 text-[11px] font-semibold uppercase leading-none tracking-[1px] text-cin-texto">
              Sem votação
            </span>
          )}
        </span>
      )}

      {data && (
        <span className="col-start-2 text-sm md:col-start-auto">
          <span className={`block ${CLASSE_ROTULO_DADO}`}>{data.rotulo}</span>
          <span className="mt-1 block font-semibold text-cin-preto">{data.valor}</span>
        </span>
      )}

      {acao && (
        <span className="col-start-2 inline-flex h-10 items-center justify-center justify-self-start rounded-full bg-cin-vermelho px-6 text-[13px] font-semibold uppercase tracking-[1px] text-white group-hover:bg-cin-vermelho-escuro md:col-start-auto md:justify-self-end">
          {acao}
        </span>
      )}
    </Link>
  );
}
