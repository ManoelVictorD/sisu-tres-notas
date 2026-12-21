// Estados carregando/vazio/erro na UI (17/12/2026): vazio e erro no
// componente real; carregando é o skeleton de boot em index.html,
// exercitado no navegador pelo qa-visual (atraso de JS).
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

beforeEach(() => localStorage.clear());

describe('estados da UI — Sisu Três Notas', () => {
  it('carregando: skeleton de boot presente no index.html', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain('data-estado="carregando"');
    expect(html).toContain('Carregando o quadro de notas');
  });
  it('erro: nota acima de 1000 avisa e ajusta', async () => {
    const user = userEvent.setup();
    render(<App />);
    const campo = screen.getByLabelText(/Nota de Matemática no Enem 2026/i);
    await user.clear(campo);
    await user.type(campo, '1500');
    expect(await screen.findByRole('alert')).toHaveTextContent(/fora da faixa do Enem/i);
  });
  it('vazio: todas as notas zeradas orientam o preenchimento', async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const campo of screen.getAllByLabelText(/^Nota de /i)) {
      await user.clear(campo);
      await user.type(campo, '0');
    }
    expect(await screen.findByText(/Nenhuma nota preenchida ainda/i)).toBeInTheDocument();
  }, 60000);
});

describe('CLS: altura do título reservada no celular (AUD-04, 21/12/2026)', () => {
  it('h1 reserva duas linhas na largura em que a Fraunces quebra o título', () => {
    // Regressão: em 390px o título nascia em uma linha na fonte de
    // reserva e quebrava para duas quando a Fraunces carregava,
    // empurrando todo o conteúdo (CLS 0,118). A reserva de altura no
    // CSS tem que existir na faixa de largura da quebra.
    const css = readFileSync('src/index.css', 'utf8');
    expect(css).toContain('@media (max-width: 26rem)');
    expect(css).toContain('h1 { min-height: 6.75rem; }');
  });
});
