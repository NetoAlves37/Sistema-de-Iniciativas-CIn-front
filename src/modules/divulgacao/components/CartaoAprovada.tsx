import { Link } from 'react-router-dom';
import { linkDetalhe } from '../../../utils/enums';
import {
  type ResumoIniciativa,
  ROTULO_PERIODICIDADE,
  TipoChip,
  useTipos,
} from '../../iniciativas';
import {
  BarraAcao,
  CLASSE_CARTAO_COM_BARRA,
  CLASSE_TITULO_CARTAO,
  fmtInstante,
  fmtPeriodo,
} from '../../compartilhado';

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

/**
 * Cartão de iniciativa aprovada: bloco com a data de início, capa com a inicial na cor do
 * tipo, etiqueta, título, período, espaço e a barra para o detalhe. O cartão inteiro é o link.
 */
export function CartaoAprovada({ iniciativa }: { iniciativa: ResumoIniciativa }) {
  const inicial = iniciativa.titulo.trim().charAt(0).toUpperCase();
  const periodicidade = ROTULO_PERIODICIDADE[iniciativa.periodicidade].toLowerCase();
  const { cor, corTexto } = useTipos().visual(iniciativa.tipo);
  const [ano, mes, dia] = iniciativa.inicio.slice(0, 10).split('-');

  return (
    <Link to={linkDetalhe(iniciativa.id)} className={CLASSE_CARTAO_COM_BARRA}>
      <span className="grid flex-1 grid-cols-[auto_1fr] content-start gap-x-6 px-6 pb-6 pt-6">
        {/* Cabeçalho: etiqueta e título à direita; o bloco de data é posto à esquerda pelo grid. */}
        <span className="col-start-2 row-start-1 min-w-0 border-l border-cin-fio pl-6">
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-[2px] text-xs font-semibold"
              style={{ backgroundColor: cor, color: corTexto }}
            >
              {inicial}
            </span>
            <TipoChip tipo={iniciativa.tipo} />
          </span>
          <span className={`mt-2 block ${CLASSE_TITULO_CARTAO}`}>{iniciativa.titulo}</span>
        </span>
        {/* A data já está no período, abaixo: o bloco é só o destaque visual. */}
        <span aria-hidden="true" className="col-start-1 row-start-1 flex flex-col items-start">
          <span className="text-5xl font-light leading-[56px] text-cin-vermelho-texto">{dia}</span>
          <span className="text-xs font-semibold tracking-[1.5px] text-cin-texto">
            {MESES[Number(mes) - 1]} · {ano}
          </span>
        </span>

        <span className="col-span-2 mt-6 grid gap-1.5 text-sm text-cin-texto">
          <span>
            {fmtPeriodo(iniciativa.inicio, iniciativa.fim)}, {periodicidade}
          </span>
          <span className="text-cin-preto">{iniciativa.espaco}</span>
          {iniciativa.decididaEm && (
            <span>
              Aprovada em{' '}
              <span className="text-cin-preto">{fmtInstante(iniciativa.decididaEm).slice(0, 10)}</span>
            </span>
          )}
        </span>
      </span>
      <BarraAcao>Ver iniciativa</BarraAcao>
    </Link>
  );
}
