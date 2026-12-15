// A46 — fuzzing da entrada não confiável real (auditoria quíntupla 15/12/2026):
// estado lido do localStorage (sanitizarEstado) e notas/pesos hostis no motor
// (limitarNota/limitarPeso/mediaPonderada/avaliarCurso). Invariantes: nunca
// lança; nota em [0,1000], peso em [0,10], média finita em [0,1000], pontos
// saneados. RNG determinístico com semente fixa: falha reproduz sempre igual.
// FUZZ_RUNS escala as execuções (CI: 5000).
import { describe, expect, it } from 'vitest';
import {
  AREAS, CURSOS_EXEMPLO, EDICOES, avaliarCurso, limitarNota, limitarPeso,
  mediaPonderada, type Notas, type NotasPorEdicao, type Pesos,
} from '../src/lib/engine';
import { sanitizarEstado } from '../src/lib/storage';

const RUNS = Number(process.env.FUZZ_RUNS ?? 1000);
function rng(semente: number) {
  let h = semente >>> 0;
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h ^= h >>> 13;
    return (h >>> 0) / 4294967295;
  };
}
const HOSTIS: unknown[] = [
  '__proto__', 'constructor', '', 'x'.repeat(5000), null, undefined,
  Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY,
  -1, 0, 1000, 1e9, {}, [], ['<script>'], '99999', '-50',
];
function lixo(aleatorio: () => number, profundidade = 0): unknown {
  const r = aleatorio();
  if (profundidade > 3 || r < 0.45) return HOSTIS[Math.floor(aleatorio() * HOSTIS.length)];
  if (r < 0.7) return Array.from({ length: Math.floor(aleatorio() * 8) }, () => lixo(aleatorio, profundidade + 1));
  const obj: Record<string, unknown> = {};
  const chaves = ['notas', 'pesosPorCurso', 'referencias', 'opcao1', 'opcao2',
    'pontos', 'acertos', 'tentativas', '2024', '2025', '2026',
    ...AREAS.map((a) => a.id), '__proto__', 'constructor'];
  for (let i = 0; i < 6; i++) obj[chaves[Math.floor(aleatorio() * chaves.length)]] = lixo(aleatorio, profundidade + 1);
  return obj;
}

describe('fuzz do motor/storage (A46)', () => {
  it(`${RUNS} estados hostis nunca quebram nem violam os limites`, () => {
    const aleatorio = rng(20261215);
    for (let i = 0; i < RUNS; i++) {
      const estado = sanitizarEstado(lixo(aleatorio));
      for (const edicao of EDICOES) {
        for (const area of AREAS) {
          expect(estado.notas[edicao][area.id]).toBeGreaterThanOrEqual(0);
          expect(estado.notas[edicao][area.id]).toBeLessThanOrEqual(1000);
        }
      }
      for (const pesos of Object.values(estado.pesosPorCurso)) {
        for (const area of AREAS) {
          expect(pesos[area.id]).toBeGreaterThanOrEqual(0);
          expect(pesos[area.id]).toBeLessThanOrEqual(10);
        }
      }
      expect(estado.pontos).toBeGreaterThanOrEqual(0);
      expect(estado.pontos).toBeLessThanOrEqual(1_000_000);
    }
  });

  it(`${RUNS} notas/pesos hostis mantêm média finita em [0,1000]`, () => {
    const aleatorio = rng(42);
    for (let i = 0; i < RUNS; i++) {
      const notas = {} as Notas;
      const pesos = {} as Pesos;
      for (const area of AREAS) {
        notas[area.id] = limitarNota(lixo(aleatorio));
        pesos[area.id] = limitarPeso(lixo(aleatorio));
        expect(notas[area.id]).toBeLessThanOrEqual(1000);
        expect(pesos[area.id]).toBeLessThanOrEqual(10);
      }
      const media = mediaPonderada(notas, pesos);
      expect(Number.isFinite(media)).toBe(true);
      expect(media).toBeGreaterThanOrEqual(0);
      expect(media).toBeLessThanOrEqual(1000);
      const porEdicao = { 2024: notas, 2025: notas, 2026: notas } as NotasPorEdicao;
      const curso = CURSOS_EXEMPLO[Math.floor(aleatorio() * CURSOS_EXEMPLO.length)];
      const resultado = avaliarCurso(porEdicao, { id: curso.id, pesos });
      expect(Number.isFinite(resultado.melhorMedia)).toBe(true);
      expect(EDICOES).toContain(resultado.melhorEdicao);
    }
  });
});
