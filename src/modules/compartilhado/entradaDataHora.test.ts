import { describe, expect, it } from 'vitest';
import {
  brParaIso,
  ehDiaIso,
  ehHora24h,
  isoParaBr,
  mascararData,
  mascararHora,
} from './entradaDataHora';

describe('entrada de data (dd/mm/aaaa)', () => {
  it('mascara só dígitos, com as barras', () => {
    expect(mascararData('10')).toBe('10');
    expect(mascararData('1002')).toBe('10/02');
    expect(mascararData('10022099')).toBe('10/02/2099');
    expect(mascararData('10/02/2099')).toBe('10/02/2099');
    expect(mascararData('100220991')).toBe('10/02/2099');
    expect(mascararData('ab')).toBe('');
  });

  it('converte entre dd/mm/aaaa e YYYY-MM-DD', () => {
    expect(brParaIso('10/02/2099')).toBe('2099-02-10');
    expect(isoParaBr('2099-02-10')).toBe('10/02/2099');
    expect(isoParaBr('')).toBe('');
    expect(isoParaBr('10/02')).toBe('10/02');
  });

  it('recusa data incompleta ou que não existe', () => {
    expect(brParaIso('10/02/20')).toBeNull();
    expect(brParaIso('31/02/2099')).toBeNull();
    expect(brParaIso('29/02/2027')).toBeNull();
    expect(brParaIso('29/02/2028')).toBe('2028-02-29');
    expect(ehDiaIso('2099-13-01')).toBe(false);
    expect(ehDiaIso('2099-12-31')).toBe(true);
  });
});

describe('entrada de hora (24h)', () => {
  it('mascara só dígitos, com os dois-pontos', () => {
    expect(mascararHora('0930')).toBe('09:30');
    expect(mascararHora('143')).toBe('14:3');
    expect(mascararHora('2h15')).toBe('21:5');
    expect(mascararHora('123456')).toBe('12:34');
    expect(mascararHora('pm')).toBe('');
  });

  it('aceita de 00:00 a 23:59', () => {
    expect(ehHora24h('00:00')).toBe(true);
    expect(ehHora24h('23:59')).toBe(true);
    expect(ehHora24h('24:00')).toBe(false);
    expect(ehHora24h('09:60')).toBe(false);
    expect(ehHora24h('9:30')).toBe(false);
  });
});
