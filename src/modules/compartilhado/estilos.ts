/**
 * Classes Tailwind compartilhadas pelas telas (cartão, botões, campos, títulos), na
 * identidade visual do CIn. Cores pelos tokens `cin-*` de `src/index.css`, que já trazem
 * os equivalentes do modo escuro.
 */

/** Foco visível em tudo que é clicável: contorno vermelho afastado 2 px. */
export const CLASSE_FOCO =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cin-vermelho-texto';

/** Cartão branco, cantos de 8 px, sombra suave e sem borda. */
export const CLASSE_CARTAO = 'rounded-lg bg-cin-superficie p-6 shadow-cin';

/**
 * Cartão com barra de ação no rodapé (`BarraAcao`): sem padding próprio, para a barra
 * encostar nas bordas. O miolo usa `CLASSE_MIOLO_CARTAO`.
 */
// Só os cantos de cima são arredondados: a barra de ação fecha o cartão com uma linha reta.
export const CLASSE_CARTAO_COM_BARRA = `group flex w-full flex-col overflow-hidden rounded-t-lg bg-cin-superficie text-left shadow-cin no-underline ${CLASSE_FOCO}`;

export const CLASSE_MIOLO_CARTAO = 'flex flex-1 flex-col px-6 pb-6 pt-6 md:px-8';

/** Cartão cinza-suave (dados da iniciativa, "Como funciona", "Novo tipo"). */
export const CLASSE_CARTAO_SUAVE = 'rounded-lg bg-cin-cinza-suave p-6';

const BASE_BOTAO = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-[13px] font-semibold uppercase leading-none tracking-[1px] ${CLASSE_FOCO} disabled:cursor-not-allowed disabled:opacity-60`;

/** Pílula vermelha com texto branco: a ação principal. */
export const BTN_PRIMARIO = `${BASE_BOTAO} bg-cin-vermelho text-white hover:bg-cin-vermelho-escuro`;

/** Pílula com borda vermelha de 1,5 px e texto vermelho. */
export const BTN_SECUNDARIO = `${BASE_BOTAO} border-[1.5px] border-cin-vermelho-texto bg-transparent text-cin-vermelho-texto hover:bg-cin-vermelho-texto/10`;

/** Pílula branca com texto vermelho, para fundo vermelho. */
export const BTN_PILULA_BRANCA = `${BASE_BOTAO} bg-white text-cin-vermelho hover:bg-cin-cinza focus-visible:outline-white`;

/** Aprovar (comitê): a ação principal da decisão, na pílula vermelha. */
export const BTN_APROVAR = BTN_PRIMARIO;

/** Botão pequeno com borda (ex.: "Editar" numa linha da tabela). */
export const BTN_PEQUENO = `inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-[1.5px] border-cin-vermelho-texto px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[1px] text-cin-vermelho-texto hover:bg-cin-vermelho-texto/10 ${CLASSE_FOCO} disabled:cursor-not-allowed disabled:opacity-60`;

/** Ação em texto, caixa-alta vermelha (ex.: Editar · Desativar · Excluir). */
export const CLASSE_LINK_ACAO = `cursor-pointer rounded-sm bg-transparent p-0 text-xs font-semibold uppercase tracking-[1px] text-cin-vermelho-texto underline-offset-4 hover:underline ${CLASSE_FOCO} disabled:cursor-not-allowed disabled:opacity-60`;

/** Rótulo de campo: 14 px, peso 600, acima do campo. */
export const CLASSE_ROTULO = 'mb-2 block text-sm font-semibold text-cin-preto';

/** Campo de 48 px de altura, borda cinza, cantos de 8 px. */
export const CLASSE_CAMPO =
  'min-h-12 w-full rounded-lg border border-cin-borda-campo bg-cin-superficie px-4 py-3 text-base text-cin-preto placeholder:text-cin-meta focus:border-cin-vermelho-texto focus:outline-2 focus:outline-cin-vermelho-texto aria-[invalid=true]:border-cin-vermelho-texto';

export const CLASSE_ERRO = 'mt-1.5 text-[13px] font-semibold text-cin-vermelho-texto';

export const CLASSE_AJUDA = 'mt-1.5 text-[13px] text-cin-meta';

/** Título de seção: 32/40, peso 300, preto. */
export const CLASSE_TITULO_SECAO = 'text-[2rem] font-light leading-10 text-cin-preto';

/** Título de cartão: 20/28, peso 600, vermelho. */
export const CLASSE_TITULO_CARTAO = 'text-xl font-semibold leading-7 text-cin-vermelho-texto';

/** Título de página: 48/56 no desktop (32/40 no celular), peso 300, vermelho. */
export const CLASSE_TITULO_PAGINA =
  'text-[2rem] font-light leading-10 text-cin-vermelho-texto md:text-5xl md:leading-[56px]';

/** Texto de abertura: 20/28, peso 400. */
export const CLASSE_ABERTURA = 'text-lg leading-7 text-cin-texto md:text-xl md:leading-7';

/** Rótulo de dado (caixa-alta 11 px) acima de um valor. */
export const CLASSE_ROTULO_DADO =
  'text-[11px] font-semibold uppercase tracking-[1.5px] text-cin-meta';

/** Contêiner das páginas: 1200 px centralizado no desktop, margens de 24 px no celular. */
export const CLASSE_CONTEINER = 'mx-auto w-full max-w-[1248px] px-6';
