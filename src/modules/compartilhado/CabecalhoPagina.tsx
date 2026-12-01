import type { ReactNode } from 'react';
import { CLASSE_ABERTURA, CLASSE_TITULO_PAGINA } from './estilos';
import { Eyebrow } from './Eyebrow';

interface CabecalhoPaginaProps {
  /** Rótulo de seção acima do título. */
  eyebrow?: ReactNode;
  /**
   * Título (h1). A palavra de destaque vai num `<em>`, que sai em Light itálico:
   * `<>Iniciativas da <em>comunidade</em></>`.
   */
  titulo: ReactNode;
  /** Texto de abertura, até 8 colunas de largura. */
  abertura?: ReactNode;
  /** Ação principal, alinhada à direita no desktop (largura total no celular). */
  acao?: ReactNode;
  /** Conteúdo extra abaixo da abertura (por exemplo, "Conectado como…"). */
  children?: ReactNode;
  className?: string;
}

/** Abertura de página: rótulo, h1 com destaque em itálico, texto de abertura e ação. */
export function CabecalhoPagina({
  eyebrow,
  titulo,
  abertura,
  acao,
  children,
  className = '',
}: CabecalhoPaginaProps) {
  return (
    <header
      className={`flex flex-col gap-6 md:flex-row md:items-start md:justify-between ${className}`}
    >
      <div className="min-w-0 md:max-w-[792px]">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h1 className={`${CLASSE_TITULO_PAGINA} [&_em]:font-light [&_em]:italic`}>{titulo}</h1>
        {abertura && <p className={`mt-4 ${CLASSE_ABERTURA}`}>{abertura}</p>}
        {children}
      </div>
      {acao && <div className="shrink-0 md:mt-12 [&>*]:w-full md:[&>*]:w-auto">{acao}</div>}
    </header>
  );
}
