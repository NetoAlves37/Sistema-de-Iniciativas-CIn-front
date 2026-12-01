import { Eyebrow } from '../../compartilhado';

interface ComoFuncionaProps {
  /** Prazos do servidor (`GET /me`). Sem eles, as etapas aparecem sem a duração. */
  prazos?: { refinamentoDias: number; votacaoDias: number };
  /** Sem votação, a etapa 2 aparece riscada. */
  comVotacao: boolean;
}

const dias = (n: number) => `${n} ${n === 1 ? 'dia' : 'dias'}`;

/** Cartão lateral do formulário: as quatro etapas do ciclo de uma iniciativa. */
export function ComoFunciona({ prazos, comVotacao }: ComoFuncionaProps) {
  const etapas = [
    {
      titulo: prazos ? dias(prazos.refinamentoDias) : 'Sugestões',
      texto: 'Aberta a sugestões. Você pode editar.',
      pulada: false,
    },
    {
      titulo: prazos ? dias(prazos.votacaoDias) : 'Votação',
      texto: comVotacao ? 'Em votação. A comunidade mostra interesse.' : 'Não haverá votação.',
      pulada: !comVotacao,
    },
    { titulo: 'Comitê', texto: 'Analisa e aprova ou reprova.', pulada: false },
    { titulo: 'Aprovada', texto: 'Entra no calendário do CIn.', pulada: false },
  ];

  return (
    <aside aria-labelledby="titulo-como-funciona" className="rounded-lg bg-cin-cinza p-6">
      <Eyebrow como="h2" id="titulo-como-funciona" className="mb-6">
        Como funciona
      </Eyebrow>
      <ol className="relative space-y-6 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-cin-borda-campo before:content-['']">
        {etapas.map((etapa, i) => (
          <li key={etapa.texto} className="relative flex gap-4">
            <span
              aria-hidden="true"
              className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                i === 0
                  ? 'bg-cin-vermelho text-white'
                  : 'border border-cin-borda-campo bg-cin-superficie text-cin-vermelho-texto'
              }`}
            >
              {i + 1}
            </span>
            <span className="text-sm leading-5">
              <span
                className={`block font-semibold text-cin-preto ${etapa.pulada ? 'line-through' : ''}`}
              >
                {etapa.titulo}
              </span>
              <span className="block text-cin-texto">{etapa.texto}</span>
            </span>
          </li>
        ))}
      </ol>
    </aside>
  );
}
