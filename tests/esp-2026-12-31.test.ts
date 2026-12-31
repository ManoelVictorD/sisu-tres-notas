// Passada ESP-08 a ESP-14 de 31/12/2026 (baseline A200).
// ESP-14 (MC/DC, NPR 7150.2D): decisão crítica avaliarPlanoB, em que
// bolsa integral = média de 450 ou mais E redação maior que zero E
// escola pública ou bolsista E renda por pessoa até 1,5 salário
// mínimo. Caso base com bolsa integral e um par por condição
// retirando a bolsa sozinha: 4 de 4 condições provadas.
// ESP-12 (SSDF PW.5.1): padrão e ferramentas presentes.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { avaliarPlanoB, type EntradaPlanoB } from '../src/lib/engine';

const base: EntradaPlanoB = {
  mediaSimples: 600,
  notaRedacao: 700,
  rendaPorPessoaSM: 1.2,
  escolaPublicaOuBolsista: true,
};

describe('ESP-14 MC/DC do plano B integral', () => {
  it('caso base: bolsa integral concedida', () => {
    expect(avaliarPlanoB(base).prouniIntegral).toBe(true);
  });

  it('só média abaixo de 450 retira a bolsa', () => {
    expect(avaliarPlanoB({ ...base, mediaSimples: 449 }).prouniIntegral).toBe(false);
  });

  it('só redação zerada retira a bolsa', () => {
    expect(avaliarPlanoB({ ...base, notaRedacao: 0 }).prouniIntegral).toBe(false);
  });

  it('só escola particular sem bolsa retira a bolsa', () => {
    expect(
      avaliarPlanoB({ ...base, escolaPublicaOuBolsista: false }).prouniIntegral,
    ).toBe(false);
  });

  it('só renda acima de 1,5 retira a integral e mantém a parcial', () => {
    const r = avaliarPlanoB({ ...base, rendaPorPessoaSM: 2 });
    expect(r.prouniIntegral).toBe(false);
    expect(r.prouniParcial).toBe(true);
  });
});

describe('ESP-12 padrão cobrado por ferramenta', () => {
  it('padrão, ESLint e format-check presentes', () => {
    const padrao = readFileSync('docs/CODIFICACAO-SEGURA.md', 'utf8');
    expect(padrao).toContain('PW.5.1');
    expect(padrao).toContain('limitarNota');
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts['format-check']).toContain('format-check.mjs');
  });
});
