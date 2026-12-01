// API pública do módulo compartilhado: só o que outros módulos e as páginas usam hoje.
// Dentro do próprio módulo, importe direto do arquivo.
export {
  BTN_APROVAR,
  BTN_PEQUENO,
  BTN_PILULA_BRANCA,
  BTN_PRIMARIO,
  BTN_SECUNDARIO,
  CLASSE_ABERTURA,
  CLASSE_AJUDA,
  CLASSE_CAMPO,
  CLASSE_CARTAO,
  CLASSE_CARTAO_COM_BARRA,
  CLASSE_CARTAO_SUAVE,
  CLASSE_MIOLO_CARTAO,
  CLASSE_CONTEINER,
  CLASSE_ERRO,
  CLASSE_FOCO,
  CLASSE_LINK_ACAO,
  CLASSE_ROTULO,
  CLASSE_ROTULO_DADO,
  CLASSE_TITULO_CARTAO,
  CLASSE_TITULO_PAGINA,
  CLASSE_TITULO_SECAO,
} from './estilos';
export { AbasFiltro } from './AbasFiltro';
export type { AbaFiltro } from './AbasFiltro';
export { BarraAcao } from './BarraAcao';
export { CabecalhoPagina, TituloComDestaque } from './CabecalhoPagina';
export { Eyebrow } from './Eyebrow';
export { fmtDia, fmtInstante, fmtPeriodo, restanteAte } from './prazo';
export { useAcao } from './useAcao';
export type { AcaoAssincrona } from './useAcao';
export { useListaPaginada } from './useListaPaginada';
export type { OpcoesPaginacao } from './useListaPaginada';
export { CampoData } from './CampoData';
export { CampoHora } from './CampoHora';
export {
  ehDiaIso,
  ehHora24h,
  isoParaBr,
  MENSAGEM_DATA_INVALIDA,
  MENSAGEM_HORA_INVALIDA,
} from './entradaDataHora';
