import { useState } from 'react';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import {
  BTN_APROVAR,
  BTN_PRIMARIO,
  BTN_SECUNDARIO,
  CLASSE_CAMPO,
  CLASSE_CARTAO,
  CLASSE_ERRO,
  CLASSE_ROTULO,
  Eyebrow,
} from '../../compartilhado';
import { MiniVotos } from '../../votacao';

export const LIMITE_JUSTIFICATIVA = 2000;
const MENSAGEM_JUSTIFICATIVA = 'A justificativa é obrigatória para reprovar.';

interface PainelDecisaoProps {
  /** Título da iniciativa, usado na confirmação da aprovação. */
  titulo: string;
  /** `permissoes.podeDecidir`. */
  podeDecidir: boolean;
  /** `permissoes.motivoNaoPodeDecidir`: mostrado quando não pode decidir. */
  motivoNaoPodeDecidir?: string;
  carregando?: boolean;
  /** Erro de justificativa vindo do servidor (422). */
  erroJustificativa?: string | null;
  aoAprovar: () => Promise<boolean>;
  aoReprovar: (justificativa: string) => Promise<boolean>;
  /** Resumo da votação mostrado no topo do cartão (opcional). */
  votos?: { comVotacao: boolean; likes: number; dislikes: number };
}

/** Decisão do comitê (só aparece para quem é do comitê, com a iniciativa em análise). */
export function PainelDecisao({
  titulo,
  podeDecidir,
  motivoNaoPodeDecidir,
  carregando = false,
  erroJustificativa,
  aoAprovar,
  aoReprovar,
  votos,
}: PainelDecisaoProps) {
  const [confirmando, setConfirmando] = useState(false);
  const [reprovando, setReprovando] = useState(false);
  const [justificativa, setJustificativa] = useState('');
  const [erroLocal, setErroLocal] = useState<string | null>(null);
  const erro = erroLocal ?? erroJustificativa ?? null;

  const confirmarReprovacao = async () => {
    const texto = justificativa.trim();
    if (!texto) {
      setErroLocal(MENSAGEM_JUSTIFICATIVA);
      return;
    }
    setErroLocal(null);
    if (await aoReprovar(texto)) {
      setReprovando(false);
      setJustificativa('');
    }
  };

  const cancelarReprovacao = () => {
    setReprovando(false);
    setJustificativa('');
    setErroLocal(null);
  };

  return (
    <section
      aria-labelledby="titulo-decisao"
      className={`${CLASSE_CARTAO} border-t-4 border-cin-vermelho-escuro md:px-8`}
    >
      <Eyebrow como="h2" id="titulo-decisao">
        Decisão do comitê
      </Eyebrow>

      {votos && (
        <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-cin-texto">
          {votos.comVotacao ? (
            <>
              <span>Votação:</span>
              <MiniVotos likes={votos.likes} dislikes={votos.dislikes} />
            </>
          ) : (
            <span className="rounded-[2px] bg-cin-cinza px-2 py-1 text-[11px] font-semibold uppercase leading-none tracking-[1px] text-cin-texto">
              Sem votação
            </span>
          )}
        </p>
      )}

      {podeDecidir ? (
        <p className="mt-4 text-sm text-cin-texto">
          Registre a decisão tomada na reunião do comitê. Basta um registro.
        </p>
      ) : (
        <p role="alert" className="mt-4 text-sm font-semibold text-cin-vermelho-texto">
          {motivoNaoPodeDecidir ?? 'Você não pode registrar a decisão desta iniciativa.'}
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          className={`${BTN_APROVAR} px-3`}
          disabled={!podeDecidir || carregando}
          onClick={() => setConfirmando(true)}
        >
          Aprovar
        </button>
        <button
          type="button"
          className={`${BTN_SECUNDARIO} px-3`}
          disabled={!podeDecidir || carregando}
          aria-expanded={reprovando}
          aria-controls="caixa-justificativa"
          onClick={() => setReprovando(true)}
        >
          Reprovar
        </button>
      </div>

      {podeDecidir && reprovando && (
        <div id="caixa-justificativa" className="mt-6">
          <label htmlFor="justificativa" className={CLASSE_ROTULO}>
            Justificativa
          </label>
          <textarea
            id="justificativa"
            rows={4}
            maxLength={LIMITE_JUSTIFICATIVA}
            value={justificativa}
            placeholder="Explique ao autor o motivo e o que pode ser ajustado"
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? 'justificativa-erro' : undefined}
            onChange={(e) => {
              setJustificativa(e.target.value);
              setErroLocal(null);
            }}
            className={CLASSE_CAMPO}
          />
          {erro && (
            <p id="justificativa-erro" className={CLASSE_ERRO}>
              {erro}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              className={BTN_PRIMARIO}
              disabled={carregando}
              onClick={confirmarReprovacao}
            >
              Confirmar reprovação
            </button>
            <button type="button" className={BTN_SECUNDARIO} onClick={cancelarReprovacao}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmando}
        onOpenChange={setConfirmando}
        title="Aprovar iniciativa"
        description={`Registrar a aprovação de "${titulo}"?`}
        confirmLabel="Confirmar aprovação"
        onConfirm={() => {
          void aoAprovar();
        }}
      />
    </section>
  );
}
