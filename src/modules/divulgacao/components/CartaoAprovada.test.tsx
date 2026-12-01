import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { resumo } from '../../iniciativas/iniciativas.fixtures';
import { CartaoAprovada } from './CartaoAprovada';

const renderizar = (i = resumo({ status: 'APROVADA' })) =>
  render(
    <MemoryRouter>
      <CartaoAprovada iniciativa={i} />
    </MemoryRouter>,
  );

describe('<CartaoAprovada>', () => {
  it('mostra bloco de data, tipo, título, período com periodicidade em minúsculas e espaço', () => {
    const { container } = renderizar();

    // Bloco de data (prancha 08): dia de início e "MÊS · ANO". É decorativo (aria-hidden):
    // a data por extenso está no período, logo abaixo.
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('10NOV · 2026');
    expect(screen.getByText('Evento')).toBeInTheDocument();
    expect(screen.getByText('Semana de Boas-Vindas')).toBeInTheDocument();
    expect(screen.getByText('10/11/2026 a 20/12/2026, semanal')).toBeInTheDocument();
    expect(screen.getByText('Auditório do CIn')).toBeInTheDocument();
  });

  it('é um link para o detalhe', () => {
    renderizar(resumo({ id: 'abc', status: 'APROVADA' }));
    expect(screen.getByRole('link')).toHaveAttribute('href', '/iniciativas/abc');
  });

  it('período de um dia só aparece sem "a" e evento único em minúsculas com espaço', () => {
    renderizar(
      resumo({ inicio: '2026-11-10', fim: '2026-11-10', periodicidade: 'EVENTO_UNICO' }),
    );
    expect(screen.getByText('10/11/2026, evento único')).toBeInTheDocument();
  });

  it('usa a cor do tipo na etiqueta', () => {
    renderizar(resumo({ tipo: 'PESQUISA' }));
    // A cor vem do cadastro de tipos (Pesquisa = #A7C7F2 em TIPOS_DE_TESTE).
    expect(screen.getByText('Pesquisa')).toHaveStyle({ backgroundColor: '#A7C7F2' });
  });
});
