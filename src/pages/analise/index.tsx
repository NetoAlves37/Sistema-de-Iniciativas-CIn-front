import { RefreshCw } from 'lucide-react';
import { useFila } from '../../modules/avaliacao';
import { IniciativaRow } from '../../modules/iniciativas';
import {
  BTN_SECUNDARIO,
  CLASSE_ABERTURA,
  CLASSE_CARTAO,
  CLASSE_CONTEINER,
  CLASSE_TITULO_PAGINA,
  Eyebrow,
  TituloComDestaque,
  fmtDia,
} from '../../modules/compartilhado';

/**
 * Quando a iniciativa chegou ao comitê: o fim da votação ou, sem votação, o fim das
 * sugestões (é nesse prazo que o job a move para Em análise).
 */
function chegouAoComite(it: { comVotacao: boolean; fimVotacao: string | null; fimRefinamento: string | null }) {
  const instante = it.comVotacao ? it.fimVotacao : it.fimRefinamento;
  return instante ? fmtDia(new Date(instante).toLocaleDateString('sv-SE')) : null;
}

/** Iniciativas em análise (HU-12): fila do comitê ordenada por relevância. */
export default function AnalisePage() {
  const { items, total, isLoading, isLoadingMore, error, temMais, verMais, reload } = useFila();

  return (
    <div className={`${CLASSE_CONTEINER} pb-16 pt-12 md:pb-24 md:pt-16`}>
      <header className="md:max-w-[792px]">
        <Eyebrow className="mb-4">Comitê avaliador</Eyebrow>
        <h1 className={CLASSE_TITULO_PAGINA}>
          <TituloComDestaque titulo="Iniciativas em análise" destaque="análise" />
          {!isLoading && !error && total > 0 && (
            <span className="ml-4 inline-flex min-w-9 items-center justify-center rounded-full bg-cin-vermelho px-3 py-1 align-middle text-base font-semibold not-italic text-white">
              <span className="sr-only">Aguardando decisão: </span>
              {total}
            </span>
          )}
        </h1>
        <p className={`mt-4 ${CLASSE_ABERTURA}`}>
          Ordenadas por relevância na votação da comunidade. Os votos são só uma referência para a
          reunião do comitê.
        </p>
      </header>

      <section aria-label="Fila de análise" className={`${CLASSE_CARTAO} mt-12 p-2 md:p-4`}>
        <div aria-live="polite" aria-busy={isLoading}>
          {isLoading && <p className="px-4 py-4 text-cin-texto">Carregando…</p>}

          {!isLoading && error && items.length === 0 && (
            <div role="alert" className="flex flex-col items-start gap-4 px-4 py-4">
              <p className="font-semibold text-cin-vermelho-texto">{error.message}</p>
              <button type="button" onClick={reload} className={BTN_SECUNDARIO}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Tentar de novo
              </button>
            </div>
          )}

          {!isLoading && !error && items.length === 0 && (
            <p className="px-4 py-4 text-cin-texto">Nenhuma iniciativa aguardando decisão.</p>
          )}

          {items.length > 0 && (
            <ul className="divide-y divide-cin-fio">
              {items.map((iniciativa, indice) => {
                const chegou = chegouAoComite(iniciativa);
                return (
                  <li key={iniciativa.id}>
                    <IniciativaRow
                      iniciativa={iniciativa}
                      rank={indice + 1}
                      mostrarVotos
                      data={chegou ? { rotulo: 'Chegou ao comitê', valor: chegou } : undefined}
                      acao="Analisar"
                      extra={
                        iniciativa.souAutor && (
                          <span className="inline-block rounded-[2px] bg-cin-vermelho px-2 py-1 text-[11px] font-semibold uppercase leading-none tracking-[1px] text-white">
                            Você é o autor
                          </span>
                        )
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}

          {error && items.length > 0 && (
            <p role="alert" className="mt-4 px-4 text-sm font-semibold text-cin-vermelho-texto">
              {error.message}
            </p>
          )}
        </div>

        {temMais && (
          <div className="mb-4 mt-6 flex justify-center">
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
      </section>
    </div>
  );
}
