import { Fragment, useState } from 'react';
import { PERFIL_LABELS } from '../../identidade';
import {
  BTN_PRIMARIO,
  CLASSE_CAMPO,
  CLASSE_ERRO,
  CLASSE_ROTULO,
  Eyebrow,
  fmtInstante,
} from '../../compartilhado';
import type { Comentario } from '../refinamento.types';

export const LIMITE_SUGESTAO = 1000;

interface PainelSugestoesProps {
  comentarios: Comentario[];
  /** Ciclo atual da iniciativa: separa os comentários por ciclo quando for maior que 1. */
  cicloAtual: number;
  /** Fase de sugestões aberta (Em andamento): mostra a caixa "Sua sugestão". */
  aberto: boolean;
  enviando?: boolean;
  /** Envia a sugestão e devolve `true` se foi registrada (a caixa só é limpa nesse caso). */
  aoEnviar: (texto: string) => Promise<boolean>;
}

function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

/** Sugestões de melhoria: lista agrupada por ciclo e, no refinamento, a caixa para sugerir. */
export function PainelSugestoes({
  comentarios,
  cicloAtual,
  aberto,
  enviando = false,
  aoEnviar,
}: PainelSugestoesProps) {
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  // Ciclo mais recente primeiro; a ordem dentro do ciclo é a do servidor.
  const ordenados = [...comentarios].sort((a, b) => b.ciclo - a.ciclo);

  const enviar = async () => {
    const limpo = texto.trim();
    if (!limpo) {
      setErro('Escreva sua sugestão antes de enviar.');
      return;
    }
    setErro(null);
    if (await aoEnviar(limpo)) setTexto('');
  };

  return (
    <section aria-labelledby="titulo-sugestoes">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-2">
        <Eyebrow como="h2" id="titulo-sugestoes">
          Sugestões de melhoria
        </Eyebrow>
        <span className="text-sm text-cin-texto">{comentarios.length} comentário(s)</span>
      </div>

      {ordenados.length > 0 ? (
        <ul className="border-t border-cin-fio">
          {ordenados.map((c, i) => {
            const separador = cicloAtual > 1 && (i === 0 || ordenados[i - 1].ciclo !== c.ciclo);
            return (
              <Fragment key={c.id}>
                {separador && (
                  <li className="border-b border-cin-fio pb-2 pt-6 text-xs font-semibold uppercase tracking-[1.5px] text-cin-vermelho-texto">
                    {c.ciclo === cicloAtual
                      ? `Ciclo ${c.ciclo} (atual)`
                      : `Ciclo ${c.ciclo} (antes da reprovação)`}
                  </li>
                )}
                <li className="flex gap-4 border-b border-cin-fio py-6">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cin-preto text-xs font-semibold text-cin-fundo"
                  >
                    {iniciais(c.autor.nome)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <strong className="text-[15px] font-semibold text-cin-preto">
                        {c.autor.nome}
                      </strong>
                      <span className="rounded-[2px] bg-cin-cinza px-2 py-1 text-[11px] font-semibold uppercase leading-none tracking-[1px] text-cin-texto">
                        {c.autor.ehAutorDaIniciativa ? 'Autor' : PERFIL_LABELS[c.autor.perfil]}
                      </span>
                      <time dateTime={c.criadoEm} className="text-[13px] text-cin-meta">
                        {fmtInstante(c.criadoEm)}
                      </time>
                    </div>
                    <p className="mt-1 text-base leading-6 break-words whitespace-pre-line text-cin-preto">
                      {c.texto}
                    </p>
                  </div>
                </li>
              </Fragment>
            );
          })}
        </ul>
      ) : (
        <p className="border-y border-cin-fio py-6 text-base text-cin-texto">
          {aberto
            ? 'Ainda não há sugestões. Seja o primeiro a contribuir.'
            : 'Nenhuma sugestão foi registrada.'}
        </p>
      )}

      {aberto ? (
        <div className="mt-8">
          <label htmlFor="nova-sugestao" className={CLASSE_ROTULO}>
            Sua sugestão
          </label>
          <textarea
            id="nova-sugestao"
            rows={4}
            maxLength={LIMITE_SUGESTAO}
            value={texto}
            placeholder="O que poderia melhorar nesta iniciativa?"
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? 'nova-sugestao-erro' : undefined}
            onChange={(e) => setTexto(e.target.value)}
            className={CLASSE_CAMPO}
          />
          {erro && (
            <p id="nova-sugestao-erro" className={CLASSE_ERRO}>
              {erro}
            </p>
          )}
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={enviar}
              disabled={enviando}
              className={`${BTN_PRIMARIO} w-full md:w-auto`}
            >
              Enviar sugestão
            </button>
          </div>
        </div>
      ) : (
        <p className="pt-6 text-sm text-cin-texto">A fase de sugestões terminou.</p>
      )}
    </section>
  );
}
