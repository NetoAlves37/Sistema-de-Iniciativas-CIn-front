import { useCallback, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CalendarioIniciativas,
  datasAposArrastar,
  datasDaOcorrencia,
  type DestinoArrasto,
  DialogoAlterarDatas,
  type IntervaloCalendario,
  type Ocorrencia,
  ocorrenciaParaEvento,
  PopoverEvento,
  useOcorrencias,
} from '../../modules/divulgacao';
import { useMe } from '../../modules/identidade';
import {
  type DatasIniciativaInput,
  type TipoIniciativa,
  useTipos,
} from '../../modules/iniciativas';
import {
  BTN_PRIMARIO,
  BTN_SECUNDARIO,
  CLASSE_CONTEINER,
  CLASSE_FOCO,
  CabecalhoPagina,
  Eyebrow,
} from '../../modules/compartilhado';
import { Links } from '../../utils/enums';

interface Selecao {
  ocorrencia: Ocorrencia;
  ancora: DOMRect;
}

interface Edicao {
  ocorrencia: Ocorrencia;
  valores: DatasIniciativaInput;
  arrastado: boolean;
}

/**
 * Calendário (HU-19, HU-20): ocorrências das aprovadas no intervalo visível. O comitê e o
 * ADMIN também alteram as datas, pelo popover ou arrastando o evento (a série inteira).
 */
export default function CalendarioPage() {
  const { me } = useMe();
  const podeAlterar = Boolean(me?.ehComite);
  const [edicao, setEdicao] = useState<Edicao | null>(null);
  const [intervalo, setIntervalo] = useState<IntervaloCalendario | null>(null);
  const { todos: tiposCadastrados, visual } = useTipos();
  // Guarda os DESMARCADOS: assim um tipo cadastrado depois já aparece marcado.
  const [desmarcados, setDesmarcados] = useState<ReadonlySet<TipoIniciativa>>(new Set());
  const tipos = useMemo(
    () => tiposCadastrados.map((t) => t.code).filter((code) => !desmarcados.has(code)),
    [tiposCadastrados, desmarcados],
  );
  const todosOsTipos = tiposCadastrados.every((t) => !desmarcados.has(t.code));
  const [minhas, setMinhas] = useState(false);
  const [selecao, setSelecao] = useState<Selecao | null>(null);

  const { ocorrencias, isLoading, error, reload } = useOcorrencias({
    intervalo,
    tipos,
    todosOsTipos,
    minhas,
  });
  const eventos = useMemo(
    () => ocorrencias.map((o) => ocorrenciaParaEvento(o, visual(o.tipo))),
    [ocorrencias, visual],
  );

  const ultimoIntervalo = useRef<IntervaloCalendario | null>(null);
  const aoMudarIntervalo = useCallback((novo: IntervaloCalendario) => {
    // O FullCalendar pode repetir `datesSet` sem mudar as datas: não refaz a busca nem fecha o popover.
    const anterior = ultimoIntervalo.current;
    if (anterior?.de === novo.de && anterior?.ate === novo.ate) return;
    ultimoIntervalo.current = novo;
    setSelecao(null);
    setIntervalo(novo);
  }, []);

  const aoSelecionar = useCallback((ocorrencia: Ocorrencia, elemento: HTMLElement) => {
    setSelecao({ ocorrencia, ancora: elemento.getBoundingClientRect() });
  }, []);

  const aoArrastar = useCallback((ocorrencia: Ocorrencia, destino: DestinoArrasto) => {
    setSelecao(null);
    setEdicao({ ocorrencia, valores: datasAposArrastar(ocorrencia, destino), arrastado: true });
  }, []);

  const alterarDatasDaSelecao = () => {
    if (!selecao) return;
    const { ocorrencia } = selecao;
    setSelecao(null);
    setEdicao({ ocorrencia, valores: datasDaOcorrencia(ocorrencia), arrastado: false });
  };

  const alternarTipo = (tipo: TipoIniciativa) =>
    setDesmarcados((atuais) => {
      const novos = new Set(atuais);
      if (novos.has(tipo)) novos.delete(tipo);
      else novos.add(tipo);
      return novos;
    });

  return (
    <div className={`${CLASSE_CONTEINER} pb-16 pt-12 md:pb-24 md:pt-16`}>
      <CabecalhoPagina
        eyebrow="Agenda do CIn"
        titulo="Calendário"
        abertura="Iniciativas aprovadas. Clique em um evento para ver os detalhes ou adicioná-lo ao seu Google Agenda."
      />

      <div className="mt-12 grid grid-cols-1 items-start gap-x-6 gap-y-10 lg:grid-cols-12">
        <aside aria-label="Filtros do calendário" className="grid gap-10 lg:col-span-3">
          <Link to={Links.SUBMETER} className={`${BTN_PRIMARIO} w-full`}>
            Submeter iniciativa
          </Link>

          <fieldset>
            <Eyebrow como="legend" className="mb-4">
              Tipos de iniciativa
            </Eyebrow>
            {tiposCadastrados.length === 0 && (
              <p className="py-1 text-sm text-cin-texto">Nenhum tipo cadastrado.</p>
            )}
            {tiposCadastrados.map((tipo) => (
              <label
                key={tipo.code}
                className="flex cursor-pointer items-center gap-3 py-1.5 text-base text-cin-preto"
              >
                <input
                  type="checkbox"
                  checked={!desmarcados.has(tipo.code)}
                  onChange={() => alternarTipo(tipo.code)}
                  className={`h-[18px] w-[18px] shrink-0 cursor-pointer accent-cin-vermelho ${CLASSE_FOCO}`}
                />
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                  style={{ backgroundColor: tipo.cor }}
                />
                {tipo.nome}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <Eyebrow como="legend" className="mb-4">
              Exibir
            </Eyebrow>
            <label className="flex cursor-pointer items-center gap-3 py-1.5 text-base text-cin-preto">
              <input
                type="checkbox"
                checked={minhas}
                onChange={(e) => setMinhas(e.target.checked)}
                className={`h-[18px] w-[18px] shrink-0 cursor-pointer accent-cin-vermelho ${CLASSE_FOCO}`}
              />
              Só as minhas iniciativas
            </label>
          </fieldset>

          {podeAlterar && (
            <p className="text-[13px] leading-5 text-cin-texto">
              Como membro do comitê, você pode alterar as datas pelo botão "Alterar datas" do evento
              ou arrastando-o para outro dia.
            </p>
          )}
        </aside>

        <div className="gcal-main min-w-0 lg:col-span-9">
          <div aria-live="polite" className="min-h-5 text-sm">
            {isLoading && <p className="text-cin-texto">Carregando…</p>}
            {!isLoading && error && (
              <div role="alert" className="mb-4 flex flex-wrap items-center gap-4">
                <p className="font-semibold text-cin-vermelho-texto">{error.message}</p>
                <button type="button" onClick={reload} className={BTN_SECUNDARIO}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Tentar de novo
                </button>
              </div>
            )}
          </div>
          <CalendarioIniciativas
            eventos={eventos}
            onIntervalo={aoMudarIntervalo}
            onSelecionar={aoSelecionar}
            onArrastar={podeAlterar ? aoArrastar : undefined}
          />
        </div>
      </div>
      {selecao && (
        <PopoverEvento
          ocorrencia={selecao.ocorrencia}
          ancora={selecao.ancora}
          onFechar={() => setSelecao(null)}
          onAlterarDatas={podeAlterar ? alterarDatasDaSelecao : undefined}
        />
      )}

      {edicao && (
        <DialogoAlterarDatas
          ocorrencia={edicao.ocorrencia}
          valoresIniciais={edicao.valores}
          arrastado={edicao.arrastado}
          onFechar={() => setEdicao(null)}
          onSalvo={() => {
            setEdicao(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
