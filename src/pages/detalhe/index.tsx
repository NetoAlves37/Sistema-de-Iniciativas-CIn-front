import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { DecisaoRegistrada, PainelDecisao, useDecisao } from '../../modules/avaliacao';
import { PERFIL_LABELS, useMe } from '../../modules/identidade';
import {
  CalloutStatus,
  DadosIniciativa,
  HistoricoStatus,
  NadaPorAqui,
  StatusBadge,
  Stepper,
  TipoChip,
  useHistorico,
  useIniciativa,
} from '../../modules/iniciativas';
import {
  BTN_SECUNDARIO,
  CLASSE_CARTAO_SUAVE,
  CLASSE_CONTEINER,
  CLASSE_FOCO,
  Eyebrow,
  fmtDia,
} from '../../modules/compartilhado';
import { PainelSugestoes, useComentarios } from '../../modules/refinamento';
import { PainelVotos, painelVotosVisivel, useVoto } from '../../modules/votacao';
import { Links, linkEditar } from '../../utils/enums';

/** Etiqueta cinza (sem votação, ciclo), no mesmo formato das de tipo e status. */
const CLASSE_ETIQUETA_CINZA =
  'inline-block whitespace-nowrap rounded-[2px] bg-cin-cinza px-2 py-1 text-[11px] font-semibold uppercase leading-none tracking-[1px] text-cin-texto';

/** `/iniciativas/:id`: situação, dados, decisão do comitê, votos, sugestões e histórico. */
export default function DetalhePage() {
  const { id } = useParams();
  const { iniciativa, isLoading, error, reload } = useIniciativa(id);

  if (!iniciativa) {
    return (
      <div className={`${CLASSE_CONTEINER} py-12 md:py-16`}>
        {isLoading && !error ? (
          <p role="status" className="text-base text-cin-texto">
            Carregando…
          </p>
        ) : (
          <NadaPorAqui
            mensagem={error?.message ?? 'Não foi possível carregar a iniciativa.'}
            aoTentarDeNovo={reload}
          />
        )}
      </div>
    );
  }

  return <Detalhe key={iniciativa.id} iniciativa={iniciativa} reload={reload} />;
}

type DetalheProps = {
  iniciativa: NonNullable<ReturnType<typeof useIniciativa>['iniciativa']>;
  reload: () => void;
};

function Detalhe({ iniciativa: it, reload }: DetalheProps) {
  const { me } = useMe();
  const navigate = useNavigate();
  const location = useLocation();

  // Muda quando o status ou o ciclo mudam: recarrega sugestões e histórico.
  const versao = `${it.status}|${it.ciclo}`;
  const { comentarios, comentar, enviando } = useComentarios(it.id, versao, { aoConflito: reload });
  const { transicoes } = useHistorico(it.id, versao);
  const decisao = useDecisao(it.id, { aoDecidir: reload, aoConflito: reload });
  const { estado: votos, votar, carregando: votando } = useVoto(
    it.id,
    { meuVoto: it.meuVoto, ...it.votos },
    { aoConflito: reload },
  );

  const voltar = () => (location.key === 'default' ? navigate(Links.INICIO) : navigate(-1));
  const { permissoes } = it;
  const mostrarDecisao = Boolean(me?.ehComite) && it.status === 'EM_ANALISE';
  const mostrarDecisaoRegistrada = it.status === 'APROVADA' && it.decisao !== null;
  const mostrarVotos = painelVotosVisivel(it.status, it.votos.likes + it.votos.dislikes);
  const temAcoes =
    permissoes.podeEditar ||
    permissoes.podeRessubmeter ||
    (it.status === 'APROVADA' && Boolean(it.googleAgendaUrl));

  return (
    <div className={`${CLASSE_CONTEINER} pb-16 pt-10 md:pb-24 md:pt-12`}>
      <header>
        <button
          type="button"
          onClick={voltar}
          className={`inline-flex cursor-pointer items-center gap-2 bg-transparent p-0 text-[13px] font-semibold uppercase tracking-[1px] text-cin-vermelho-texto hover:underline ${CLASSE_FOCO}`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </button>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <TipoChip tipo={it.tipo} />
          <StatusBadge status={it.status} />
          {!it.comVotacao && <span className={CLASSE_ETIQUETA_CINZA}>Sem votação</span>}
          {it.ciclo > 1 && <span className={CLASSE_ETIQUETA_CINZA}>Ciclo {it.ciclo}</span>}
        </div>

        <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <h1 className="text-[2rem] font-light leading-10 break-words text-cin-vermelho-texto md:text-[2.5rem] md:leading-[48px]">
              {it.titulo}
            </h1>
            <p className="mt-3 text-sm text-cin-texto">
              Proposta por <strong className="font-semibold text-cin-preto">{it.autor.nome}</strong>{' '}
              ({PERFIL_LABELS[it.autor.perfil]})
              <span aria-hidden="true"> · </span>
              <span>{fmtDia(it.criadaEm)}</span>
            </p>
          </div>

          {temAcoes && (
            <div className="flex shrink-0 flex-col gap-3 md:items-end [&>*]:w-full md:[&>*]:w-auto">
              {permissoes.podeEditar && (
                <Link to={linkEditar(it.id)} className={BTN_SECUNDARIO}>
                  Editar iniciativa
                </Link>
              )}
              {permissoes.podeRessubmeter && (
                <Link to={linkEditar(it.id)} className={BTN_SECUNDARIO}>
                  Editar e ressubmeter
                </Link>
              )}
              {it.status === 'APROVADA' && it.googleAgendaUrl && (
                <a
                  href={it.googleAgendaUrl}
                  target="_blank"
                  rel="noopener"
                  className={BTN_SECUNDARIO}
                >
                  Adicionar ao Google Agenda
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      <Stepper
        status={it.status}
        comVotacao={it.comVotacao}
        datas={{
          ciclo: it.ciclo,
          criadaEm: it.criadaEm,
          fimRefinamento: it.fimRefinamento,
          fimVotacao: it.fimVotacao,
          decididaEm: it.decisao?.decididaEm,
        }}
      />
      <CalloutStatus iniciativa={it} />

      {/*
        A coluna lateral vem antes no DOM: a ordem de tabulação continua a de antes (decisão
        do comitê antes dos votos) e, no celular, a decisão aparece no alto. No desktop o grid
        a leva para a direita (4 colunas) e a principal ocupa 8.
      */}
      <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-4 lg:col-start-9 lg:row-start-1">
          {mostrarDecisao && (
            <PainelDecisao
              titulo={it.titulo}
              podeDecidir={permissoes.podeDecidir}
              motivoNaoPodeDecidir={permissoes.motivoNaoPodeDecidir}
              carregando={decisao.carregando}
              erroJustificativa={decisao.erroJustificativa}
              aoAprovar={decisao.aprovar}
              aoReprovar={decisao.reprovar}
              votos={{ comVotacao: it.comVotacao, ...it.votos }}
            />
          )}
          {mostrarDecisaoRegistrada && it.decisao && <DecisaoRegistrada decisao={it.decisao} />}

          <section aria-labelledby="titulo-dados" className={`${CLASSE_CARTAO_SUAVE} md:p-8`}>
            <Eyebrow como="h2" id="titulo-dados" className="mb-6">
              Dados da iniciativa
            </Eyebrow>
            <DadosIniciativa iniciativa={it} semTextos />
          </section>
        </div>

        <div className="min-w-0 space-y-12 lg:col-span-8 lg:col-start-1 lg:row-start-1">
          {mostrarVotos && (
            <PainelVotos
              votos={votos}
              emVotacao={it.status === 'EM_VOTACAO'}
              podeVotar={permissoes.podeVotar}
              carregando={votando}
              aoVotar={votar}
            />
          )}

          <section aria-labelledby="titulo-sobre">
            <Eyebrow como="h2" id="titulo-sobre">
              Sobre a iniciativa
            </Eyebrow>
            <p className="mt-4 text-xl leading-7 break-words whitespace-pre-line text-cin-preto">
              {it.resumo}
            </p>
            {it.detalhe && (
              <p className="mt-4 text-base leading-6 break-words whitespace-pre-line text-cin-texto">
                {it.detalhe}
              </p>
            )}
          </section>

          <PainelSugestoes
            comentarios={comentarios}
            cicloAtual={it.ciclo}
            aberto={it.status === 'EM_ANDAMENTO'}
            enviando={enviando}
            aoEnviar={comentar}
          />

          <HistoricoStatus transicoes={transicoes} />
        </div>
      </div>
    </div>
  );
}
