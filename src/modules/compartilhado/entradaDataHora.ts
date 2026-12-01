/**
 * Entrada de data e hora no padrão brasileiro (`dd/mm/aaaa` e 24h `hh:mm`), sem depender do
 * idioma do navegador. A tela mostra o formato brasileiro; o resto do app e a API continuam
 * usando `YYYY-MM-DD` e `HH:mm`.
 */

const DIA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const DIA_BR = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const HORA_24H = /^([01]\d|2[0-3]):[0-5]\d$/;

export const MENSAGEM_DATA_INVALIDA = 'Informe uma data válida no formato dd/mm/aaaa.';
export const MENSAGEM_HORA_INVALIDA = 'Informe a hora no formato hh:mm, de 00:00 a 23:59.';

/** O dia existe no calendário (recusa 31/02, 29/02 fora de ano bissexto etc.)? */
function diaExiste(ano: number, mes: number, dia: number): boolean {
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;
}

/** `YYYY-MM-DD` de um dia que existe no calendário. */
export function ehDiaIso(valor: string): boolean {
  const m = DIA_ISO.exec(valor);
  return m !== null && diaExiste(Number(m[1]), Number(m[2]), Number(m[3]));
}

/** `HH:mm` de 00:00 a 23:59. */
export function ehHora24h(valor: string): boolean {
  return HORA_24H.test(valor);
}

/** `dd/mm/aaaa` → `YYYY-MM-DD`, ou `null` se a data estiver incompleta ou não existir. */
export function brParaIso(valor: string): string | null {
  const m = DIA_BR.exec(valor);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  return ehDiaIso(iso) ? iso : null;
}

/** `YYYY-MM-DD` → `dd/mm/aaaa`. Qualquer outro texto volta como está. */
export function isoParaBr(valor: string): string {
  const m = DIA_ISO.exec(valor);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : valor;
}

/** Máscara de data: só dígitos (até 8), com as barras. Ex.: `"1002"` → `"10/02"`. */
export function mascararData(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}

/** Máscara de hora 24h: só dígitos (até 4), com os dois-pontos. Ex.: `"143"` → `"14:3"`. */
export function mascararHora(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d;
}
