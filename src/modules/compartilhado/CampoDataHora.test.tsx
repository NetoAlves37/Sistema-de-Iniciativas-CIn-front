import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CampoData } from './CampoData';
import { CampoHora } from './CampoHora';

describe('CampoHora', () => {
  it('é texto 24h, sem o AM/PM do navegador, e entrega o valor formatado', () => {
    const onValueChange = vi.fn();
    render(<CampoHora aria-label="Hora de início" value="" onValueChange={onValueChange} />);
    const campo = screen.getByLabelText('Hora de início');
    expect(campo).toHaveAttribute('type', 'text');
    expect(campo).toHaveAttribute('placeholder', 'hh:mm');

    fireEvent.change(campo, { target: { value: '1830' } });
    expect(onValueChange).toHaveBeenLastCalledWith('18:30');
  });

  it('no relógio escolhe a hora e depois o minuto', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <CampoHora aria-label="Hora de início" value="" onValueChange={onValueChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Escolher horário: Hora de início' }));

    const relogio = screen.getByRole('dialog', { name: 'Relógio: Hora de início' });
    const horas = within(relogio).getByRole('group', { name: 'Horas' });
    expect(within(horas).getAllByRole('button')).toHaveLength(24);
    fireEvent.click(within(horas).getByRole('button', { name: '14 horas' }));
    expect(onValueChange).toHaveBeenLastCalledWith('14:00');

    rerender(<CampoHora aria-label="Hora de início" value="14:00" onValueChange={onValueChange} />);
    const minutos = within(relogio).getByRole('group', { name: 'Minutos' });
    expect(within(minutos).getAllByRole('button')).toHaveLength(12);
    fireEvent.click(within(minutos).getByRole('button', { name: '30 minutos' }));
    expect(onValueChange).toHaveBeenLastCalledWith('14:30');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('abre na hora já escolhida, com o foco nela', () => {
    render(<CampoHora aria-label="Hora de início" value="09:15" onValueChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Escolher horário: Hora de início' }));
    expect(screen.getByRole('button', { name: '09 horas' })).toHaveFocus();
    expect(screen.getByRole('button', { name: '09 horas' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('Esc fecha o relógio e devolve o foco ao botão', () => {
    render(<CampoHora aria-label="Hora de início" value="09:00" onValueChange={vi.fn()} />);
    const botao = screen.getByRole('button', { name: 'Escolher horário: Hora de início' });
    fireEvent.click(botao);
    fireEvent.keyDown(screen.getByRole('button', { name: '09 horas' }), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(botao).toHaveFocus();
  });
});

describe('CampoData', () => {
  it('mostra dd/mm/aaaa e entrega YYYY-MM-DD quando a data está completa', () => {
    const onValueChange = vi.fn();
    render(<CampoData aria-label="Data de início" value="2099-02-10" onValueChange={onValueChange} />);
    const campo = screen.getByLabelText<HTMLInputElement>('Data de início');
    expect(campo).toHaveAttribute('type', 'text');
    expect(campo).toHaveAttribute('placeholder', 'dd/mm/aaaa');
    expect(campo.value).toBe('10/02/2099');

    fireEvent.change(campo, { target: { value: '0103' } });
    expect(campo.value).toBe('01/03');
    expect(onValueChange).toHaveBeenLastCalledWith('01/03');

    fireEvent.change(campo, { target: { value: '01032099' } });
    expect(campo.value).toBe('01/03/2099');
    expect(onValueChange).toHaveBeenLastCalledWith('2099-03-01');
  });

  it('abre o calendário em pt-BR no mês da data e escolhe um dia', () => {
    const onValueChange = vi.fn();
    render(<CampoData aria-label="Data de início" value="2099-02-10" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir calendário: Data de início' }));

    const calendario = screen.getByRole('dialog', { name: 'Calendário: Data de início' });
    expect(calendario).toHaveTextContent(/fevereiro/i);

    fireEvent.click(within(calendario).getByRole('button', { name: /20 de fevereiro/i }));
    expect(onValueChange).toHaveBeenLastCalledWith('2099-02-20');
    expect(screen.getByLabelText('Data de início')).toHaveValue('20/02/2099');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('reexibe quando o valor muda por fora', () => {
    function Pai() {
      const [valor, setValor] = useState('2099-02-10');
      return (
        <>
          <CampoData aria-label="Data" value={valor} onValueChange={setValor} />
          <button type="button" onClick={() => setValor('2099-12-25')}>
            trocar
          </button>
        </>
      );
    }
    render(<Pai />);
    fireEvent.click(screen.getByRole('button', { name: 'trocar' }));
    expect(screen.getByLabelText('Data')).toHaveValue('25/12/2099');
  });
});
