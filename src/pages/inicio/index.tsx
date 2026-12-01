import type { ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  BTN_PILULA_BRANCA,
  BTN_PRIMARIO,
  BTN_SECUNDARIO,
  CLASSE_CONTEINER,
  CLASSE_TITULO_SECAO,
  CabecalhoPagina,
  Eyebrow,
} from '../../modules/compartilhado';
import {
  type OrdenacaoIniciativas,
  type StatusIniciativa,
  useIniciativas,
} from '../../modules/iniciativas';
import { PERFIL_LABELS, useMe } from '../../modules/identidade';
import { Links } from '../../utils/enums';
import { CartaoAndamento, CartaoVotacao } from './CartoesInicio';

const LIMITE_POR_SECAO = 10;
const RECARGA_MS = 60_000;

interface SecaoProps {
  id: string;
  /** Rótulo da seção (h2). Dá o nome da região. */
  rotulo: ReactNode;
  /** Nome da região quando o rótulo visível é mais curto que ele. */
  nomeRegiao?: string;
  /** Frase grande abaixo do rótulo, com o destaque em `<em>`. */
  frase: ReactNode;
  /** A frase repete o rótulo e fica escondida dos leitores de tela. */
  fraseRepeteRotulo?: boolean;
  dica: string;
  status: StatusIniciativa;
  ordenar: OrdenacaoIniciativas;
  vazio: string;
  ranking?: boolean;
  /** Fundo da faixa e colunas da grade de cartões. */
  faixa: string;
  colunas: string;
}

/** Seção de lista do início: 10 itens por vez, "Ver mais", estados de carregando e erro. */
function Secao({
  id,
  rotulo,
  nomeRegiao,
  frase,
  fraseRepeteRotulo,
  dica,
  status,
  ordenar,
  vazio,
  ranking,
  faixa,
  colunas,
}: SecaoProps) {
  const lista = useIniciativas(
    { status, ordenar },
    { limit: LIMITE_POR_SECAO, recarregarACada: RECARGA_MS },
  );
  const { items, isLoading, isLoadingMore, error, temMais, verMais, reload } = lista;

  return (
    <section
      aria-labelledby={nomeRegiao ? undefined : id}
      aria-label={nomeRegiao}
      className={`py-12 md:py-16 ${faixa}`}
    >
      <div className={CLASSE_CONTEINER}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <Eyebrow como="h2" id={id}>
            {rotulo}
          </Eyebrow>
          <span className="text-sm text-cin-texto">{dica}</span>
        </div>
        <p
          aria-hidden={fraseRepeteRotulo || undefined}
          className={`mt-4 ${CLASSE_TITULO_SECAO} [&_em]:italic`}
        >
          {frase}
        </p>

        <div aria-live="polite" aria-busy={isLoading} className="mt-8">
          {isLoading && <p className="py-4 text-cin-texto">Carregando…</p>}

          {!isLoading && error && items.length === 0 && (
            <div role="alert" className="flex flex-col items-start gap-4 py-2">
              <p className="font-semibold text-cin-vermelho-texto">{error.message}</p>
              <button type="button" onClick={reload} className={BTN_SECUNDARIO}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Tentar de novo
              </button>
            </div>
          )}

          {!isLoading && !error && items.length === 0 && (
            <p className="py-4 text-cin-texto">{vazio}</p>
          )}

          {items.length > 0 && (
            <ul className={`grid gap-6 ${colunas}`}>
              {items.map((iniciativa, indice) => (
                <li key={iniciativa.id} className="flex">
                  {ranking ? (
                    <CartaoVotacao iniciativa={iniciativa} rank={indice + 1} />
                  ) : (
                    <CartaoAndamento iniciativa={iniciativa} />
                  )}
                </li>
              ))}
            </ul>
          )}

          {error && items.length > 0 && (
            <p role="alert" className="mt-4 text-sm font-semibold text-cin-vermelho-texto">
              {error.message}
            </p>
          )}
        </div>

        {temMais && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={verMais}
              disabled={isLoadingMore}
              className={`${BTN_SECUNDARIO} w-full md:w-auto`}
            >
              {isLoadingMore ? 'Carregando…' : 'Ver mais'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/** Início (HU-17): iniciativas em votação (por relevância) e em andamento (por prazo). */
export default function InicioPage() {
  const { me } = useMe();
  return (
    <div>
      <div className={`${CLASSE_CONTEINER} pb-12 pt-12 md:pb-16 md:pt-16`}>
        <CabecalhoPagina
          eyebrow="Sistema de Iniciativas CIn"
          titulo="Iniciativas da comunidade"
          destaque="comunidade"
          abertura="Sugira melhorias nas iniciativas em andamento e vote nas que estão em votação. Os votos mostram o interesse do público e não decidem a aprovação."
          acao={
            <Link to={Links.SUBMETER} className={BTN_PRIMARIO}>
              Submeter iniciativa
            </Link>
          }
        >
          {me && (
            <p data-testid="usuario-conectado" className="mt-6 text-sm text-cin-texto">
              Conectado como <strong className="font-semibold text-cin-preto">{me.nome}</strong> (
              {PERFIL_LABELS[me.perfil]})
            </p>
          )}
        </CabecalhoPagina>
      </div>

      <Secao
        id="secao-votacao"
        rotulo="Em votação"
        frase={
          <>
            Vote no que você quer ver <em>acontecer</em>
          </>
        }
        dica="Ordenadas por relevância"
        status="EM_VOTACAO"
        ordenar="relevancia"
        vazio="Nenhuma iniciativa em votação agora."
        ranking
        faixa="bg-cin-cinza-suave"
        colunas="md:grid-cols-2"
      />
      <Secao
        id="secao-andamento"
        rotulo={
          <>
            Em andamento<span className="sr-only">: abertas a sugestões</span>
          </>
        }
        nomeRegiao="Em andamento: abertas a sugestões"
        frase={
          <>
            Abertas a <em>sugestões</em>
          </>
        }
        fraseRepeteRotulo
        dica="Ordenadas pelo prazo mais próximo"
        status="EM_ANDAMENTO"
        ordenar="prazo"
        vazio="Nenhuma iniciativa recebendo sugestões agora."
        faixa="bg-cin-superficie"
        colunas="md:grid-cols-2 lg:grid-cols-4"
      />

      <section aria-labelledby="convite-submeter" className="bg-cin-vermelho py-12 md:py-16">
        <div className={`${CLASSE_CONTEINER} text-center`}>
          <h2
            id="convite-submeter"
            className="text-[2rem] font-light leading-10 text-white md:text-[2.5rem] md:leading-[48px] [&_em]:italic"
          >
            Tem uma ideia para o <em>CIn</em>?
          </h2>
          <p className="mt-2 text-base text-white md:text-lg">
            Proponha uma atividade. A comunidade sugere melhorias e o comitê decide.
          </p>
          <Link
            to={Links.SUBMETER}
            aria-label="Submeter iniciativa para o CIn"
            className={`${BTN_PILULA_BRANCA} mt-8 w-full md:w-auto`}
          >
            Submeter iniciativa
          </Link>
        </div>
      </section>
    </div>
  );
}
