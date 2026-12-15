import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

beforeEach(() => {
  localStorage.clear();
});

describe('App — Sisu Três Notas', () => {
  it('abre no simulador com as três edições e os cursos de exemplo', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Sisu Três Notas/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nota de Matemática no Enem 2026/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Medicina \(exemplo\)/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: /Estratégia das 2 opções/i })).toBeInTheDocument();
  });

  it('declara que referência não é nota de corte oficial', () => {
    render(<App />);
    expect(screen.getAllByText(/não é nota de corte oficial/i).length).toBeGreaterThan(0);
  });

  it('editar uma nota recalcula a média simples', async () => {
    const user = userEvent.setup();
    render(<App />);
    const campo = screen.getByLabelText(/Nota de Matemática no Enem 2026/i);
    await user.clear(campo);
    await user.type(campo, '1000');
    // (700+680+590+1000+840)/5 = 762
    expect(screen.getByText('762,00')).toBeInTheDocument();
  });

  it('aba Desafio permite apostar e revela o resultado', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Desafio' }));
    expect(screen.getByText(/qual edição vence/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Aposto no Enem 2026/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/edição de 20\d\d/);
    expect(screen.getByRole('button', { name: /Próximo desafio/i })).toBeInTheDocument();
  });

  it('aba Plano B mostra Prouni e Fies com regra geral', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Plano B' }));
    expect(screen.getByText(/Prouni bolsa integral/i)).toBeInTheDocument();
    expect(screen.getByText(/Fies \(financiamento\)/i)).toBeInTheDocument();
    expect(screen.getByText(/confirme sempre no edital/i)).toBeInTheDocument();
  });

  it('aba Regras explica a regra das três notas e a privacidade', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Regras e fontes' }));
    expect(screen.getByText(/regra das três notas/i)).toBeInTheDocument();
    expect(screen.getByText(/localStorage/i)).toBeInTheDocument();
  });

  it('trocar a 1ª opção atualiza a estratégia sem quebrar', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(
      screen.getByLabelText(/Curso da 1ª opção/i),
      'direito-exemplo',
    );
    expect(screen.getByLabelText(/Curso da 1ª opção/i)).toHaveValue('direito-exemplo');
  });
});
