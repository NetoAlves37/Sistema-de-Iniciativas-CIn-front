import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { CLASSE_CARTAO, CLASSE_FOCO, Eyebrow } from '../../compartilhado';
import type { ValorVoto } from '../../iniciativas/iniciativas.types';
import type { EstadoVotos } from '../useVoto';
import { percentualPositivos } from '../positivos';
import { BarraPositivos } from './BarraPositivos';

interface PainelVotosProps {
  votos: EstadoVotos;
  /** A iniciativa está em votação (senão, a votação já encerrou). */
  emVotacao: boolean;
  /** `permissoes.podeVotar`: com `false` os botões ficam desabilitados. */
  podeVotar: boolean;
  carregando?: boolean;
  aoVotar: (valor: ValorVoto) => void;
}

/** "Interesse da comunidade": like e dislike (com retirada), barra de positivos e relevância. */
export function PainelVotos({ votos, emVotacao, podeVotar, carregando = false, aoVotar }: PainelVotosProps) {
  const total = votos.likes + votos.dislikes;
  const percentual = percentualPositivos(votos.likes, votos.dislikes);
  // Fechado (encerrada ou sem permissão): fundo cinza. Só "carregando" usa a opacidade.
  const fechado = !emVotacao || !podeVotar;
  const desabilitado = fechado || carregando;

  const botao = (valor: ValorVoto, rotulo: string, quantidade: number, Icone: typeof ThumbsUp) => {
    const marcado = votos.meuVoto === valor;
    const visual = fechado
      ? 'border-cin-cinza bg-cin-cinza text-cin-texto'
      : marcado
        ? 'border-cin-vermelho bg-cin-vermelho text-white hover:bg-cin-vermelho-escuro'
        : 'border-cin-borda-campo bg-cin-superficie text-cin-preto hover:border-cin-vermelho-texto';
    return (
      <button
        type="button"
        aria-pressed={marcado}
        aria-label={`${rotulo}, ${quantidade} votos`}
        disabled={desabilitado}
        onClick={() => aoVotar(valor)}
        className={`inline-flex h-12 min-w-28 cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.5px] px-6 text-base font-semibold transition-colors ${CLASSE_FOCO} disabled:cursor-not-allowed ${carregando && !fechado ? 'disabled:opacity-60' : ''} ${visual}`}
      >
        <Icone className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        <span>{quantidade}</span>
      </button>
    );
  };

  return (
    <section aria-labelledby="titulo-votos" className={`${CLASSE_CARTAO} md:px-8`}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <Eyebrow como="h2" id="titulo-votos">
          Interesse da comunidade
        </Eyebrow>
        <span className="text-sm text-cin-texto">
          {emVotacao ? 'Clique de novo no mesmo botão para retirar seu voto' : 'Votação encerrada'}
        </span>
      </div>
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="flex gap-4">
          {botao(1, 'Like', votos.likes, ThumbsUp)}
          {botao(-1, 'Dislike', votos.dislikes, ThumbsDown)}
        </div>
        <div className="min-w-0 flex-1">
          <BarraPositivos percentual={percentual} />
          <p aria-live="polite" className="mt-3 text-sm text-cin-texto">
            {total} voto(s), {percentual}% positivos. Índice de relevância:{' '}
            {Math.round(votos.relevancia * 100)}
          </p>
        </div>
      </div>
    </section>
  );
}
