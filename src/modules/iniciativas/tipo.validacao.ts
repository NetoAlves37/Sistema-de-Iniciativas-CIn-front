export const FORMATO_COR = /^#[0-9A-Fa-f]{6}$/;
export const LIMITE_NOME = 60;

export interface ValoresTipo {
  nome: string;
  cor: string;
}

export type ErrosTipo = Partial<Record<keyof ValoresTipo, string>>;

/** Mesmas regras e mensagens do backend, para avisar antes de enviar. */
export function validarTipo({ nome, cor }: ValoresTipo): ErrosTipo {
  const erros: ErrosTipo = {};
  if (!nome.trim()) erros.nome = 'Informe o nome do tipo.';
  else if (nome.trim().length > LIMITE_NOME)
    erros.nome = `O nome deve ter no máximo ${LIMITE_NOME} caracteres.`;
  if (!cor.trim()) erros.cor = 'Escolha a cor do tipo.';
  else if (!FORMATO_COR.test(cor.trim())) erros.cor = 'Informe a cor no formato #RRGGBB.';
  return erros;
}
