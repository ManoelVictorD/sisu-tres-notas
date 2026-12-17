// Testes antecipatórios (A109, 17/12/2026): metamórfico, golden e
// combinatorial sobre o motor de médias do Sisu.
import { describe, expect, it } from 'vitest';
import {
  AREAS, CURSOS_EXEMPLO, EDICOES, NOTAS_EXEMPLO, avaliarTodos,
  mediaPonderada, mediaSimples,
} from '../src/lib/engine';

describe('antecipatórios — metamórfico', () => {
  it('escalar todos os pesos pelo mesmo fator não muda a média ponderada', () => {
    const notas = NOTAS_EXEMPLO[2026];
    for (const curso of CURSOS_EXEMPLO) {
      const base = mediaPonderada(notas, curso.pesos);
      const escalado = Object.fromEntries(
        Object.entries(curso.pesos).map(([k, v]) => [k, v / 2]), // metade: sem bater no teto de peso 10
      ) as typeof curso.pesos;
      expect(mediaPonderada(notas, escalado)).toBeCloseTo(base, 10);
    }
  });
  it('subir qualquer nota nunca derruba a média simples', () => {
    for (const edicao of EDICOES) {
      const base = mediaSimples(NOTAS_EXEMPLO[edicao]);
      for (const area of AREAS) {
        const notas = { ...NOTAS_EXEMPLO[edicao], [area.id]: NOTAS_EXEMPLO[edicao][area.id] + 10 };
        expect(mediaSimples(notas)).toBeGreaterThan(base);
      }
    }
  });
});

describe('antecipatórios — golden + combinatorial', () => {
  it('golden: médias simples da candidata de exemplo', () => {
    expect(EDICOES.map((e) => Math.round(mediaSimples(NOTAS_EXEMPLO[e])))).toEqual([666, 686, 706]);
  });
  it('combinatorial: todo curso × edição produz média dentro de 0–1000', () => {
    const resultados = avaliarTodos(NOTAS_EXEMPLO, CURSOS_EXEMPLO);
    expect(resultados).toHaveLength(CURSOS_EXEMPLO.length);
    for (const r of resultados) {
      for (const item of r.porEdicao) {
        expect(item.media).toBeGreaterThanOrEqual(0);
        expect(item.media).toBeLessThanOrEqual(1000);
      }
      expect(EDICOES).toContain(r.melhorEdicao);
    }
  });
});
