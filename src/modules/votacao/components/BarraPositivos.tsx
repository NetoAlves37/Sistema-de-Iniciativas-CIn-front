/**
 * Barra de % positivos: trilho cinza e preenchimento vermelho. É decorativa
 * (`aria-hidden`): o número vem sempre num texto ao lado.
 */
export function BarraPositivos({ percentual, fina = false }: { percentual: number; fina?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`block w-full overflow-hidden rounded-full bg-cin-fio ${fina ? 'h-1' : 'h-1.5'}`}
    >
      <span className="block h-full rounded-full bg-cin-vermelho" style={{ width: `${percentual}%` }} />
    </span>
  );
}
