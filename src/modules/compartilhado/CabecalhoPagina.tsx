import type { ReactNode } from 'react';
import { CLASSE_ABERTURA, CLASSE_TITULO_PAGINA } from './estilos';
import { Eyebrow } from './Eyebrow';

interface CabecalhoPaginaProps {
  /** Rótulo de seção acima do título. */
  eyebrow?: ReactNode;
  /** Título (h1), exatamente como deve ser lido. */
  titulo: string;
  /** Trecho do título que sai em Light itálico (a última ocorrência dele). */
  destaque?: string;
  /** Texto de abertura, até 8 colunas de largura. */
  abertura?: ReactNode;
  /** Ação principal, alinhada à direita no desktop (largura total no celular). */
  acao?: ReactNode;
  /** Conteúdo extra abaixo da abertura (por exemplo, "Conectado como…"). */
  children?: ReactNode;
  /** Classe do título (por exemplo, um tamanho menor no detalhe). */
  classeTitulo?: string;
  className?: string;
}

/**
 * Título com destaque em itálico. O texto inteiro fica num nó só (para leitores de tela e
 * buscas por texto) e a versão com o `<em>`, que só muda o visual, fica escondida deles.
 */
export function TituloComDestaque({ titulo, destaque }: { titulo: string; destaque?: string }) {
  const posicao = destaque ? titulo.lastIndexOf(destaque) : -1;
  if (!destaque || posicao < 0) return <>{titulo}</>;
  return (
    <>
      <span className="sr-only">{titulo}</span>
      <span aria-hidden="true">
        {titulo.slice(0, posicao)}
        <em className="font-light italic">{destaque}</em>
        {titulo.slice(posicao + destaque.length)}
      </span>
    </>
  );
}

/** Abertura de página: rótulo, h1 com destaque em itálico, texto de abertura e ação. */
export function CabecalhoPagina({
  eyebrow,
  titulo,
  destaque,
  abertura,
  acao,
  children,
  classeTitulo = CLASSE_TITULO_PAGINA,
  className = '',
}: CabecalhoPaginaProps) {
  return (
    <header
      className={`flex flex-col gap-6 md:flex-row md:items-start md:justify-between ${className}`}
    >
      <div className="min-w-0 md:max-w-[792px]">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h1 className={classeTitulo}>
          <TituloComDestaque titulo={titulo} destaque={destaque} />
        </h1>
        {abertura && <p className={`mt-4 ${CLASSE_ABERTURA}`}>{abertura}</p>}
        {children}
      </div>
      {acao && <div className="shrink-0 md:mt-[60px] [&>*]:w-full md:[&>*]:w-auto">{acao}</div>}
    </header>
  );
}
