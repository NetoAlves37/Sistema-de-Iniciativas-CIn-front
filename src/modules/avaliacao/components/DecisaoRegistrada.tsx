import { CLASSE_CARTAO, Eyebrow, fmtDia } from '../../compartilhado';
import type { Decisao } from '../../iniciativas';

/**
 * Decisão já registrada (somente leitura): resultado, data, quem registrou e o parecer, se
 * houver. O perfil de quem decidiu não vem da API, então não aparece.
 */
export function DecisaoRegistrada({ decisao }: { decisao: Decisao }) {
  const aprovada = decisao.resultado === 'APROVADA';
  return (
    <section
      aria-labelledby="titulo-decisao"
      className={`${CLASSE_CARTAO} border-t-4 md:px-8 ${aprovada ? 'border-[var(--st-aprovada)]' : 'border-cin-vermelho-escuro'}`}
    >
      <Eyebrow como="h2" id="titulo-decisao">
        Decisão do comitê
      </Eyebrow>
      <p className="mt-4 text-base text-cin-texto">
        <strong
          className={`font-semibold ${aprovada ? 'text-[var(--st-aprovada)]' : 'text-[var(--st-reprovada)]'}`}
        >
          {aprovada ? 'Aprovada' : 'Reprovada'}
        </strong>{' '}
        em {fmtDia(decisao.decididaEm)}
      </p>
      <p className="mt-1 text-sm text-cin-texto">
        por <strong className="font-semibold text-cin-preto">{decisao.decisor.nome}</strong>
      </p>
      {decisao.justificativa && (
        <blockquote className="mt-4 text-base leading-6 text-cin-preto">
          “{decisao.justificativa}”
        </blockquote>
      )}
    </section>
  );
}
