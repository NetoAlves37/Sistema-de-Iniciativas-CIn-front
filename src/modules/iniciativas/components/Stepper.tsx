import { format } from 'date-fns';
import type { StatusIniciativa } from '../iniciativas.types';

/** Datas do ciclo atual, para a linha de baixo de cada etapa (todas opcionais). */
export interface DatasEtapas {
  ciclo: number;
  criadaEm?: string | null;
  fimRefinamento?: string | null;
  fimVotacao?: string | null;
  decididaEm?: string | null;
}

interface StepperProps {
  status: StatusIniciativa;
  comVotacao: boolean;
  /** Sem as datas, cada etapa mostra só o nome. */
  datas?: DatasEtapas;
}

interface Etapa {
  chave: string;
  rotulo: string;
  /** Sem votação, a etapa "Em votação" é pulada. */
  pulada: boolean;
  /** Linha de baixo: datas ou observação. */
  nota?: string;
}

const diaMes = (iso: string | null | undefined) => (iso ? format(new Date(iso), 'dd/MM') : null);

/** "01/12 a 04/12" ou, sem o começo, "até 04/12". */
function intervalo(inicio: string | null | undefined, fim: string | null | undefined) {
  const [a, b] = [diaMes(inicio), diaMes(fim)];
  if (a && b) return `${a} a ${b}`;
  return b ? `até ${b}` : undefined;
}

function notas(status: StatusIniciativa, comVotacao: boolean, datas: DatasEtapas) {
  // O começo do refinamento só é conhecido no 1º ciclo (a criação); depois de uma
  // ressubmissão a API não devolve esse instante.
  const inicioRefinamento = datas.ciclo === 1 ? datas.criadaEm : null;
  const decidida = status === 'APROVADA' || status === 'REPROVADA';
  return [
    intervalo(inicioRefinamento, datas.fimRefinamento),
    comVotacao ? intervalo(datas.fimRefinamento, datas.fimVotacao) : undefined,
    'pelo comitê',
    decidida && datas.decididaEm ? `em ${diaMes(datas.decididaEm)}` : 'ou reprovada',
  ];
}

/** Etapas do ciclo: Em andamento, Em votação, Em análise e a decisão (Aprovada ou Reprovada). */
export function Stepper({ status, comVotacao, datas }: StepperProps) {
  const final = status === 'REPROVADA' ? 'Reprovada' : 'Aprovada';
  const linhas = datas ? notas(status, comVotacao, datas) : [];
  const etapas: Etapa[] = [
    { chave: 'EM_ANDAMENTO', rotulo: 'Em andamento', pulada: false, nota: linhas[0] },
    { chave: 'EM_VOTACAO', rotulo: 'Em votação', pulada: !comVotacao, nota: linhas[1] },
    { chave: 'EM_ANALISE', rotulo: 'Em análise', pulada: false, nota: linhas[2] },
    { chave: 'FINAL', rotulo: final, pulada: false, nota: linhas[3] },
  ];
  const atual =
    status === 'APROVADA' || status === 'REPROVADA'
      ? 3
      : etapas.findIndex((e) => e.chave === status);
  const encerrada = status === 'APROVADA';

  return (
    <div className="my-8">
      {/* Celular: versão compacta. A lista completa fica para leitores de tela também. */}
      <p className="text-sm text-cin-texto md:hidden" aria-hidden="true">
        <span className="font-semibold text-cin-preto">
          Etapa {atual + 1} de {etapas.length}
        </span>{' '}
        · {etapas[atual].rotulo}
      </p>
      <ol aria-label="Etapas" className="sr-only md:not-sr-only md:grid md:grid-cols-4">
        {etapas.map((etapa, i) => {
          const corrente = i === atual;
          const concluida = (i < atual && !etapa.pulada) || (corrente && encerrada);
          // A linha até a próxima etapa fica vermelha quando esta já passou.
          const linhaFeita = i < atual;
          const circulo = concluida
            ? 'border-cin-vermelho bg-cin-vermelho text-white'
            : corrente
              ? 'border-cin-vermelho bg-cin-superficie'
              : 'border-cin-borda-campo bg-cin-superficie';
          return (
            <li
              key={etapa.chave}
              aria-current={corrente ? 'step' : undefined}
              className="relative pr-4"
            >
              {i < etapas.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-5 right-0 top-[9px] h-0.5 ${linhaFeita ? 'bg-cin-vermelho' : 'bg-cin-fio'}`}
                />
              )}
              <span
                aria-hidden="true"
                className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 text-[11px] font-semibold leading-none ${circulo}`}
              >
                {concluida ? '✓' : corrente && <span className="h-2 w-2 rounded-full bg-cin-vermelho" />}
              </span>
              <span
                className={`mt-3 block text-sm ${corrente ? 'font-semibold text-cin-preto' : 'text-cin-texto'} ${etapa.pulada ? 'line-through' : ''}`}
              >
                {etapa.rotulo}
              </span>
              {etapa.pulada && <span className="block text-xs italic text-cin-meta">sem votação</span>}
              {!etapa.pulada && etapa.nota && (
                <span className="mt-0.5 block text-xs text-cin-meta">{etapa.nota}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
