import { Link } from 'react-router-dom';
import {
  BarraAcao,
  CLASSE_CARTAO_COM_BARRA,
  CLASSE_MIOLO_CARTAO,
  CLASSE_ROTULO_DADO,
  CLASSE_TITULO_CARTAO,
  restanteAte,
} from '../../modules/compartilhado';
import { type ResumoIniciativa, TipoChip } from '../../modules/iniciativas';
import { BarraPositivos, MiniVotos, percentualPositivos } from '../../modules/votacao';
import { linkDetalhe } from '../../utils/enums';

interface CartaoProps {
  iniciativa: ResumoIniciativa;
  /** Instante de referência do prazo (injetável nos testes). */
  agora?: number;
}

/**
 * Cartão de iniciativa em votação: posição no ranking, tipo, prazo, título, resumo, barra de
 * % positivos e a barra "Votar". O cartão inteiro é um link para o detalhe.
 */
export function CartaoVotacao({ iniciativa, rank, agora }: CartaoProps & { rank: number }) {
  const restante = restanteAte(iniciativa.prazoAtual, agora);
  const { likes, dislikes } = iniciativa.votos;
  const percentual = percentualPositivos(likes, dislikes);

  return (
    <Link to={linkDetalhe(iniciativa.id)} className={CLASSE_CARTAO_COM_BARRA}>
      <span className={CLASSE_MIOLO_CARTAO}>
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-cin-texto">
          <span className="flex items-center gap-3">
            <span className="text-sm font-semibold text-cin-preto">{rank}º</span>
            <TipoChip tipo={iniciativa.tipo} />
          </span>
          {restante && (
            <span>
              Encerra em <strong className="font-semibold text-cin-preto">{restante}</strong>
            </span>
          )}
        </span>
        <span className={`mt-4 block ${CLASSE_TITULO_CARTAO}`}>{iniciativa.titulo}</span>
        <span className="mt-2 block text-base leading-6 text-cin-texto">{iniciativa.resumo}</span>
        <span className="mt-2 block text-sm text-cin-meta">{iniciativa.autor.nome}</span>
        <span className="mt-auto block pt-6">
          <BarraPositivos percentual={percentual} />
          <span className="mt-3 flex items-center justify-between gap-4">
            <MiniVotos likes={likes} dislikes={dislikes} />
            <span className="text-sm text-cin-texto">{percentual}% positivos</span>
          </span>
        </span>
      </span>
      <BarraAcao>Votar</BarraAcao>
    </Link>
  );
}

/**
 * Cartão de iniciativa em andamento: tipo, título, resumo, autor e sugestões, prazo das
 * sugestões e a barra "Sugerir melhoria". O cartão inteiro é um link para o detalhe.
 */
export function CartaoAndamento({ iniciativa, agora }: CartaoProps) {
  const restante = restanteAte(iniciativa.prazoAtual, agora);

  return (
    <Link to={linkDetalhe(iniciativa.id)} className={CLASSE_CARTAO_COM_BARRA}>
      <span className={CLASSE_MIOLO_CARTAO}>
        <span>
          <TipoChip tipo={iniciativa.tipo} />
        </span>
        <span className={`mt-4 block ${CLASSE_TITULO_CARTAO}`}>{iniciativa.titulo}</span>
        <span className="mt-3 hidden text-sm leading-5 text-cin-texto md:block">
          {iniciativa.resumo}
        </span>
        <span className="mt-auto block pt-4">
          <span className="block text-[13px] text-cin-meta">
            <strong className="font-semibold text-cin-preto">{iniciativa.autor.nome}</strong>
            <span aria-hidden="true"> · </span>
            <span>{iniciativa.sugestoesCicloAtual} sugestões</span>
          </span>
          {restante && (
            <span className="mt-3 flex items-baseline justify-between gap-2 border-t border-cin-fio pt-3">
              <span className={CLASSE_ROTULO_DADO}>Sugestões até</span>{' '}
              <strong className="text-lg font-semibold text-cin-preto">{restante}</strong>
            </span>
          )}
        </span>
      </span>
      <BarraAcao>Sugerir melhoria</BarraAcao>
    </Link>
  );
}
