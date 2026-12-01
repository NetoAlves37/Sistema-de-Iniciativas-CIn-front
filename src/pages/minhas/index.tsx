import { useState } from 'react';
import { FolderOpen, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ErrorScreen,
  Frame,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableMessageRow,
  TableRow,
  TableSkeletonRows,
  httpErrors,
} from '@cincoders/cinnamon';
import { EmptyState } from '../../components/EmptyState';
import { MiniVotos } from '../../modules/votacao';
import {
  ROTULO_STATUS,
  STATUS_ORDEM,
  StatusBadge,
  type StatusIniciativa,
  TipoChip,
  totalDasContagens,
  useMinhas,
} from '../../modules/iniciativas';
import {
  AbasFiltro,
  BTN_PEQUENO,
  BTN_PRIMARIO,
  BTN_SECUNDARIO,
  CLASSE_CARTAO,
  CLASSE_CONTEINER,
  CLASSE_FOCO,
  CabecalhoPagina,
} from '../../modules/compartilhado';
import { Links, linkDetalhe, linkEditar } from '../../utils/enums';
import { podeEditarNaLista, proximoPasso } from './proximoPasso';

const COLUNAS = 6;

/*
 * Espaçamento das células. A TableCell e a TableHead da cinnamon declaram p-2.5, mas essas
 * classes perdem para o reset do Tailwind (a mesma questão de camadas descrita no
 * index.css), e o conteúdo encostava nas bordas. Sem mexer na cinnamon, o espaço fica no
 * conteúdo de cada célula, que é nosso.
 */
function Celula({
  children,
  primeira,
  ultima,
}: {
  children: React.ReactNode;
  primeira?: boolean;
  ultima?: boolean;
}) {
  return (
    <div
      className={`py-4 leading-normal text-cin-preto ${primeira ? 'pl-5 pr-3' : ultima ? 'pl-3 pr-5 text-right' : 'px-3'}`}
    >
      {children}
    </div>
  );
}

function Cabeca({ children, primeira }: { children: React.ReactNode; primeira?: boolean }) {
  return (
    <span
      // O <th> da cinnamon ainda aplica ~10 px de recuo que o <td> perde: aqui sai 10 px a menos.
      className={`block py-3 text-[13px] font-semibold text-cin-texto ${primeira ? 'pl-2.5 pr-3' : 'pl-0.5 pr-3'}`}
    >
      {children}
    </span>
  );
}

/** Minhas iniciativas (HU-15): chips por status e tabela, com filtro e paginação no servidor. */
export default function MinhasPage() {
  const [filtro, setFiltro] = useState<StatusIniciativa | undefined>(undefined);
  const { items, isLoading, isLoadingMore, error, temMais, verMais, reload, contagemPorStatus } =
    useMinhas(filtro, { limit: 20 });

  const totalGeral = totalDasContagens(contagemPorStatus);
  const nuncaSubmeteu = !isLoading && !error && !filtro && items.length === 0;

  const cabecalho = (comSubtitulo: boolean) => (
    <CabecalhoPagina
      eyebrow="Acompanhamento"
      titulo="Minhas iniciativas"
      destaque="iniciativas"
      abertura={comSubtitulo ? 'Acompanhe o status de cada iniciativa que você propôs.' : undefined}
      acao={
        comSubtitulo ? (
          <Link to={Links.SUBMETER} className={BTN_PRIMARIO}>
            Submeter iniciativa
          </Link>
        ) : undefined
      }
    />
  );

  if (nuncaSubmeteu) {
    return (
      <div className={`${CLASSE_CONTEINER} pb-16 pt-12 md:pb-24 md:pt-16`}>
        {cabecalho(false)}
        <div className={`${CLASSE_CARTAO} mt-12 text-center md:p-10`}>
          <EmptyState
            icon={FolderOpen}
            title="Você ainda não submeteu nenhuma iniciativa."
            description="Quando você submeter, ela aparece aqui com o status e o próximo passo."
            action={
              <Link to={Links.SUBMETER} className={`${BTN_PRIMARIO} mt-6`}>
                Submeter iniciativa
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const statusComIniciativas = STATUS_ORDEM.filter((s) => (contagemPorStatus?.[s] ?? 0) > 0);

  return (
    <div className={`${CLASSE_CONTEINER} pb-16 pt-12 md:pb-24 md:pt-16`}>
      {cabecalho(true)}

      <div className="mb-8 mt-12">
        <AbasFiltro
          rotulo="Filtrar por status"
          abas={[
            {
              chave: 'todas',
              rotulo: `Todas (${totalGeral})`,
              ativa: !filtro,
              aoEscolher: () => setFiltro(undefined),
            },
            ...statusComIniciativas.map((status) => ({
              chave: status,
              rotulo: `${ROTULO_STATUS[status]} (${contagemPorStatus?.[status]})`,
              ativa: filtro === status,
              aoEscolher: () => setFiltro(status),
            })),
          ]}
        />
      </div>

      {/* Table da cinnamon como está: o wrapper só devolve a fonte dela e rola no celular. */}
      <div className="cin-fonte-sistema overflow-x-auto">
      <Frame className="w-full">
        <Table variant="card" exportEnabled={false}>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Cabeca primeira>Iniciativa</Cabeca>
              </TableHead>
              <TableHead>
                <Cabeca>Tipo</Cabeca>
              </TableHead>
              <TableHead>
                <Cabeca>Status</Cabeca>
              </TableHead>
              <TableHead>
                <Cabeca>Próximo passo</Cabeca>
              </TableHead>
              <TableHead>
                <Cabeca>Votos</Cabeca>
              </TableHead>
              <TableHead>
                <span className="sr-only">Ações</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeletonRows columns={COLUNAS} />
            ) : error && items.length === 0 ? (
              <TableMessageRow colSpan={COLUNAS}>
                <div role="alert" className="flex flex-col items-center py-4">
                  <ErrorScreen errorType={httpErrors.SERVER_ERROR} />
                  <p className="mt-2 text-sm font-semibold text-cin-vermelho-texto">{error.message}</p>
                  <button
                    type="button"
                    onClick={reload}
                    className={`${BTN_PRIMARIO} mt-4`}
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Tentar de novo
                  </button>
                </div>
              </TableMessageRow>
            ) : items.length === 0 ? (
              <TableMessageRow colSpan={COLUNAS}>
                <p className="py-4 text-cin-texto">
                  Nenhuma iniciativa com este status.
                </p>
              </TableMessageRow>
            ) : (
              items.map((iniciativa) => (
                <TableRow key={iniciativa.id}>
                  <TableCell>
                    <Celula primeira>
                    <Link
                      to={linkDetalhe(iniciativa.id)}
                      className={`font-semibold text-cin-vermelho-texto underline-offset-2 hover:underline ${CLASSE_FOCO}`}
                    >
                      {iniciativa.titulo}
                    </Link>
                    </Celula>
                  </TableCell>
                  <TableCell>
                    <Celula>
                      <TipoChip tipo={iniciativa.tipo} />
                    </Celula>
                  </TableCell>
                  <TableCell>
                    <Celula>
                      <StatusBadge status={iniciativa.status} />
                    </Celula>
                  </TableCell>
                  <TableCell>
                    <Celula>{proximoPasso(iniciativa)}</Celula>
                  </TableCell>
                  <TableCell>
                    <Celula>
                      <MiniVotos
                        likes={iniciativa.votos.likes}
                        dislikes={iniciativa.votos.dislikes}
                      />
                    </Celula>
                  </TableCell>
                  <TableCell>
                    <Celula ultima>
                    {podeEditarNaLista(iniciativa.status) && (
                      <Link
                        to={linkEditar(iniciativa.id)}
                        aria-label={`Editar ${iniciativa.titulo}`}
                        className={BTN_PEQUENO}
                      >
                        Editar
                      </Link>
                    )}
                    </Celula>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Frame>
      </div>

      <div aria-live="polite" className="mt-8 flex flex-col items-center gap-2">
        {error && items.length > 0 && (
          <p role="alert" className="text-sm font-semibold text-cin-vermelho-texto">
            {error.message}
          </p>
        )}
        {temMais && (
          <button
            type="button"
            onClick={verMais}
            disabled={isLoadingMore}
            className={`${BTN_SECUNDARIO} w-full md:w-auto`}
          >
            {isLoadingMore ? 'Carregando…' : 'Ver mais'}
          </button>
        )}
      </div>
    </div>
  );
}
