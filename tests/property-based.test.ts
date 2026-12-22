// Property-based formal do motor (ESP-14, 22/12/2026): gerador com
// semente fixa sobre as invariantes do dominio, executando na suite do
// CI (npm test). A mesma semente reexecuta a mesma sequencia de casos,
// entao qualquer falha e reproduzivel sem biblioteca nova.
import { describe, expect, it } from "vitest";
import {
  AREAS,
  EDICOES,
  avaliarCurso,
  ganhoPorArea,
  limitarNota,
  limitarPeso,
  mediaPonderada,
  mediaSimples,
  type Notas,
  type NotasPorEdicao,
  type Pesos,
} from "../src/lib/engine";
import { sanitizarEstado } from "../src/lib/storage";

function rng(semente: number) {
  let a = semente >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CASOS = 600;

function notasGeradas(rand: () => number): Notas {
  const notas = {} as Notas;
  for (const area of AREAS) notas[area.id] = Math.floor(rand() * 10001) / 10;
  return notas;
}

function pesosGerados(rand: () => number): Pesos {
  const pesos = {} as Pesos;
  for (const area of AREAS) pesos[area.id] = Math.floor(rand() * 101) / 10;
  return pesos;
}

describe("property-based do motor com semente 20261222", () => {
  it("media ponderada fica entre a menor e a maior nota com peso positivo", () => {
    const rand = rng(20261222);
    for (let i = 0; i < CASOS; i += 1) {
      const notas = notasGeradas(rand);
      const pesos = pesosGerados(rand);
      const comPeso = AREAS.filter((a) => pesos[a.id] > 0).map((a) => notas[a.id]);
      const media = mediaPonderada(notas, pesos);
      if (comPeso.length === 0) {
        expect(media).toBe(0);
      } else {
        expect(media).toBeGreaterThanOrEqual(Math.min(...comPeso) - 0.01);
        expect(media).toBeLessThanOrEqual(Math.max(...comPeso) + 0.01);
      }
      expect(media).toBeGreaterThanOrEqual(0);
      expect(media).toBeLessThanOrEqual(1000);
    }
  });

  it("subir qualquer nota nunca reduz a media ponderada nem a simples", () => {
    const rand = rng(20261223);
    for (let i = 0; i < CASOS; i += 1) {
      const notas = notasGeradas(rand);
      const pesos = pesosGerados(rand);
      const area = AREAS[Math.floor(rand() * AREAS.length)].id;
      const subida: Notas = { ...notas, [area]: Math.min(1000, notas[area] + rand() * 200) };
      expect(mediaPonderada(subida, pesos)).toBeGreaterThanOrEqual(mediaPonderada(notas, pesos));
      expect(mediaSimples(subida)).toBeGreaterThanOrEqual(mediaSimples(notas));
    }
  });

  it("escalar todos os pesos pelo mesmo fator nao muda a media", () => {
    const rand = rng(20261224);
    for (let i = 0; i < CASOS; i += 1) {
      const notas = notasGeradas(rand);
      // Pesos pares e metade exata: o limitador arredonda peso a uma
      // casa decimal, entao escala arbitraria mudaria a media de
      // verdade. A propriedade vale para a escala representavel.
      const pesos = {} as Pesos;
      for (const area of AREAS) pesos[area.id] = Math.floor(rand() * 6) * 2;
      const escalados = {} as Pesos;
      for (const area of AREAS) escalados[area.id] = pesos[area.id] / 2;
      expect(Math.abs(mediaPonderada(notas, escalados) - mediaPonderada(notas, pesos)))
        .toBeLessThanOrEqual(0.02);
    }
  });

  it("edicao vencedora e sempre o maximo das tres medias, com vantagem coerente", () => {
    const rand = rng(20261225);
    for (let i = 0; i < CASOS; i += 1) {
      const notas = {} as NotasPorEdicao;
      for (const edicao of EDICOES) notas[edicao] = notasGeradas(rand);
      const pesos = pesosGerados(rand);
      const resultado = avaliarCurso(notas, { id: "curso-gerado", pesos });
      const medias = EDICOES.map((edicao) => mediaPonderada(notas[edicao], pesos));
      expect(resultado.melhorMedia).toBe(Math.max(...medias));
      expect(resultado.porEdicao).toHaveLength(3);
      for (const linha of resultado.porEdicao) {
        expect(linha.diferencaParaMelhor).toBeGreaterThanOrEqual(0);
        expect(Math.abs(linha.media + linha.diferencaParaMelhor - resultado.melhorMedia))
          .toBeLessThanOrEqual(0.01);
      }
      const ordenadas = [...medias].sort((a, b) => b - a);
      expect(Math.abs(resultado.vantagem - (ordenadas[0] - ordenadas[1]))).toBeLessThanOrEqual(0.01);
      expect(resultado.empate).toBe(ordenadas[0] === ordenadas[1]);
    }
  });

  it("ganho por area e nao negativo e cresce com o peso da area", () => {
    const rand = rng(20261226);
    for (let i = 0; i < CASOS; i += 1) {
      const pesos = pesosGerados(rand);
      const ganho = ganhoPorArea(pesos, 50);
      for (const area of AREAS) expect(ganho[area.id]).toBeGreaterThanOrEqual(0);
      const ordenadas = [...AREAS].sort((a, b) => pesos[a.id] - pesos[b.id]);
      for (let j = 1; j < ordenadas.length; j += 1) {
        expect(ganho[ordenadas[j].id]).toBeGreaterThanOrEqual(ganho[ordenadas[j - 1].id] - 0.01);
      }
    }
  });

  it("limitadores e sanitizacao nunca lancam e sempre devolvem faixa valida", () => {
    const rand = rng(20261227);
    const hostis: unknown[] = [null, undefined, Number.NaN, Infinity, -Infinity, {}, [], "abc", "", true];
    for (let i = 0; i < CASOS; i += 1) {
      const bruto = rand() < 0.3
        ? hostis[Math.floor(rand() * hostis.length)]
        : (rand() - 0.5) * 4000;
      const nota = limitarNota(bruto);
      expect(nota).toBeGreaterThanOrEqual(0);
      expect(nota).toBeLessThanOrEqual(1000);
      const peso = limitarPeso(bruto);
      expect(peso).toBeGreaterThanOrEqual(0);
      expect(peso).toBeLessThanOrEqual(10);
      const estado = sanitizarEstado({ notas: bruto, cursos: bruto, versao: bruto });
      expect(estado).toBeTypeOf("object");
    }
  });
});
