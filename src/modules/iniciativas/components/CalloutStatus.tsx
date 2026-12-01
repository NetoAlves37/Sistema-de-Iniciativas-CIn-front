import type { ReactNode } from 'react';
import type { DetalheIniciativa } from '../iniciativas.types';
import { fmtInstante, restanteAte } from '../../compartilhado';

interface CalloutStatusProps {
  iniciativa: DetalheIniciativa;
  /** Instante de referência do "X restantes" (injetável nos testes). */
  agora?: number;
}

type Tom = 'info' | 'aviso' | 'ok' | 'neutro';

/**
 * Aviso no estilo do portal: fundo cinza, fio vermelho de 4 px à esquerda e a primeira linha
 * em destaque. Reutilizado pelo callout de status e pela justificativa do comitê. O `tom`
 * continua no contrato, mas todos os avisos têm o mesmo visual.
 */
export function Destaque({ children }: { tom?: Tom; children: ReactNode }) {
  return (
    <div className="my-6 space-y-2 border-l-4 border-cin-vermelho bg-cin-cinza px-6 py-4 text-[15px] leading-6 text-cin-texto [&>p:first-child]:font-semibold [&>p:first-child]:text-cin-preto [&_strong]:font-semibold [&_strong]:text-cin-preto">
      {children}
    </div>
  );
}

function restantes(prazo: string | null, agora?: number): string {
  const texto = restanteAte(prazo, agora);
  if (!texto) return '';
  return texto === 'encerrado' ? ' (encerrado)' : ` (${texto} restantes)`;
}

/** Texto de situação conforme o status (e a variante sem votação). */
export function CalloutStatus({ iniciativa, agora }: CalloutStatusProps) {
  const { status, comVotacao, decisao } = iniciativa;

  switch (status) {
    case 'EM_ANDAMENTO':
      return (
        <Destaque tom="aviso">
          <p>
            <strong>Aberta a sugestões até {fmtInstante(iniciativa.fimRefinamento)}</strong>
            {restantes(iniciativa.fimRefinamento, agora)}.
          </p>
          <p>
            {comVotacao
              ? 'Depois disso a votação abre automaticamente e a edição é bloqueada.'
              : 'Depois disso a iniciativa segue para o comitê e a edição é bloqueada.'}
          </p>
        </Destaque>
      );
    case 'EM_VOTACAO':
      return (
        <Destaque tom="info">
          <p>
            <strong>Votação aberta até {fmtInstante(iniciativa.fimVotacao)}</strong>
            {restantes(iniciativa.fimVotacao, agora)}.
          </p>
          <p>
            Os votos não aprovam nem reprovam; servem para ordenar as iniciativas por relevância.
          </p>
        </Destaque>
      );
    case 'EM_ANALISE':
      return (
        <Destaque tom="aviso">
          <p>
            <strong>Aguardando a decisão do comitê avaliador.</strong>
          </p>
        </Destaque>
      );
    case 'APROVADA':
      return (
        <Destaque tom="ok">
          <p>
            <strong>Aprovada em {fmtInstante(decisao?.decididaEm)}</strong> por{' '}
            {decisao?.decisor.nome ?? '—'}, em nome do comitê. Já aparece em Iniciativas aprovadas e
            no Calendário.
          </p>
        </Destaque>
      );
    case 'REPROVADA':
      return (
        <Destaque>
          <p>
            <strong>Reprovada em {fmtInstante(decisao?.decididaEm)}</strong> por{' '}
            {decisao?.decisor.nome ?? '—'}, em nome do comitê.
          </p>
          <p>
            <strong>Justificativa:</strong> {decisao?.justificativa ?? iniciativa.ultimaJustificativa}
          </p>
          {iniciativa.permissoes.podeRessubmeter && (
            <p>
              Você pode editar e ressubmeter quantas vezes quiser. A iniciativa volta para sugestões
              e votação.
            </p>
          )}
        </Destaque>
      );
  }
}
