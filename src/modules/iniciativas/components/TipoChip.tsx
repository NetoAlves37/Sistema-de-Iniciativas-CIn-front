import type { TipoIniciativa } from '../iniciativas.types';
import { useTipos } from '../useTipos';

/**
 * Etiqueta sólida do tipo, na cor cadastrada. O texto é branco ou escuro, o que tiver mais
 * contraste: a cor do tipo é livre e uma cor clara com texto branco ficaria ilegível.
 */
export function TipoChip({ tipo }: { tipo: TipoIniciativa }) {
  const { visual } = useTipos();
  const { nome, cor, corTexto } = visual(tipo);
  return (
    <span
      className="inline-block whitespace-nowrap rounded-[2px] px-2 py-1 text-[11px] font-semibold uppercase leading-none tracking-[1px]"
      style={{ backgroundColor: cor, color: corTexto }}
    >
      {nome}
    </span>
  );
}
