import { describe, expect, it } from 'vitest';
import {
  CURSOS_EXEMPLO,
  NOTAS_EXEMPLO,
  areaMaisValiosa,
  avaliarCurso,
  avaliarOpcao,
  avaliarPlanoB,
  avaliarTodos,
  classificarMargem,
  edicoesVencedoras,
  formatarNota,
  ganhoPorArea,
  gerarDesafio,
  limitarNota,
  limitarPeso,
  mediaPonderada,
  mediaSimples,
  melhorEdicaoPlanoB,
  montarEstrategia,
  nivelPorPontos,
  pontosDoPalpite,
  type Notas,
  type Pesos,
} from '../src/lib/engine';

const notasIguais = (v: number): Notas => ({
  linguagens: v,
  humanas: v,
  natureza: v,
  matematica: v,
  redacao: v,
});
const pesosIguais = (v: number): Pesos => ({
  linguagens: v,
  humanas: v,
  natureza: v,
  matematica: v,
  redacao: v,
});

describe('limitarNota / limitarPeso', () => {
  it('limita nota ao intervalo 0..1000', () => {
    expect(limitarNota(-50)).toBe(0);
    expect(limitarNota(1500)).toBe(1000);
    expect(limitarNota(700)).toBe(700);
  });
  it('nota inválida vira 0, nunca NaN', () => {
    expect(limitarNota(Number.NaN)).toBe(0);
    expect(limitarNota('abc')).toBe(0);
    expect(limitarNota(undefined)).toBe(0);
  });
  it('limita peso ao intervalo 0..10', () => {
    expect(limitarPeso(-1)).toBe(0);
    expect(limitarPeso(99)).toBe(10);
    expect(limitarPeso(2.5)).toBe(2.5);
  });
});

describe('mediaPonderada', () => {
  it('com pesos iguais, é a média simples', () => {
    expect(mediaPonderada(NOTAS_EXEMPLO[2026], pesosIguais(1))).toBe(
      mediaSimples(NOTAS_EXEMPLO[2026]),
    );
  });
  it('peso maior puxa a média para a área pesada', () => {
    const notas = { ...notasIguais(500), matematica: 900 };
    const pesos = { ...pesosIguais(1), matematica: 4 };
    // (500*4 + 900*4) / 8 = 700
    expect(mediaPonderada(notas, pesos)).toBe(700);
  });
  it('todos os pesos zero não divide por zero', () => {
    expect(mediaPonderada(notasIguais(800), pesosIguais(0))).toBe(0);
  });
  it('nota fora da faixa é limitada antes de ponderar', () => {
    expect(mediaPonderada(notasIguais(2000), pesosIguais(1))).toBe(1000);
  });
});

describe('avaliarCurso — a melhor edição por curso', () => {
  it('no exemplo, Medicina (peso em Natureza) é vencida por 2025', () => {
    const medicina = CURSOS_EXEMPLO.find((c) => c.id === 'medicina-exemplo')!;
    expect(avaliarCurso(NOTAS_EXEMPLO, medicina).melhorEdicao).toBe(2025);
  });
  it('no exemplo, Direito (Linguagens/Humanas/Redação) é vencido por 2026', () => {
    const direito = CURSOS_EXEMPLO.find((c) => c.id === 'direito-exemplo')!;
    expect(avaliarCurso(NOTAS_EXEMPLO, direito).melhorEdicao).toBe(2026);
  });
  it('a edição vencedora muda de curso para curso (lição central)', () => {
    const vencedoras = edicoesVencedoras(avaliarTodos(NOTAS_EXEMPLO, CURSOS_EXEMPLO));
    expect(vencedoras.length).toBeGreaterThan(1);
    expect(vencedoras).toContain(2025);
    expect(vencedoras).toContain(2026);
  });
  it('vantagem é a diferença para a segunda colocada', () => {
    const r = avaliarCurso(NOTAS_EXEMPLO, CURSOS_EXEMPLO[0]);
    const ordenadas = [...r.porEdicao].sort((a, b) => b.media - a.media);
    expect(r.vantagem).toBeCloseTo(ordenadas[0].media - ordenadas[1].media, 2);
  });
  it('diferença para a melhor é 0 na vencedora e positiva nas outras', () => {
    const r = avaliarCurso(NOTAS_EXEMPLO, CURSOS_EXEMPLO[0]);
    for (const item of r.porEdicao) {
      if (item.edicao === r.melhorEdicao) expect(item.diferencaParaMelhor).toBe(0);
      else expect(item.diferencaParaMelhor).toBeGreaterThan(0);
    }
  });
  it('empate técnico é detectado', () => {
    const notas = { 2024: notasIguais(700), 2025: notasIguais(700), 2026: notasIguais(600) };
    const r = avaliarCurso(notas, { id: 'x', pesos: pesosIguais(1) });
    expect(r.empate).toBe(true);
    expect(r.vantagem).toBe(0);
  });
  it('curso sem pesos não quebra', () => {
    const r = avaliarCurso(NOTAS_EXEMPLO, { id: 'x', pesos: pesosIguais(0) });
    expect(r.melhorMedia).toBe(0);
  });
});

describe('ganhoPorArea / areaMaisValiosa', () => {
  it('área com peso 4 rende 4x a de peso 1', () => {
    const ganho = ganhoPorArea({ ...pesosIguais(1), matematica: 4 }, 50);
    expect(ganho.matematica).toBeCloseTo(ganho.linguagens * 4, 2);
  });
  it('a área mais valiosa é a de maior peso', () => {
    expect(areaMaisValiosa({ ...pesosIguais(1), natureza: 3 })).toBe('natureza');
  });
  it('pesos zerados geram ganho zero', () => {
    expect(ganhoPorArea(pesosIguais(0)).matematica).toBe(0);
  });
});

describe('estratégia das 2 opções', () => {
  it('classifica margens', () => {
    expect(classificarMargem(50)).toBe('segura');
    expect(classificarMargem(10)).toBe('disputa');
    expect(classificarMargem(-20)).toBe('sonho');
    expect(classificarMargem(-100)).toBe('abaixo');
  });
  it('margem = melhor média − referência definida', () => {
    const opcao = avaliarOpcao(NOTAS_EXEMPLO, CURSOS_EXEMPLO[0], 700);
    expect(opcao.margem).toBeCloseTo(opcao.melhorMedia - 700, 2);
  });
  it('sonho + segura é o par clássico saudável', () => {
    const e = montarEstrategia(
      { cursoId: 'a', melhorEdicao: 2026, melhorMedia: 780, referencia: 800, margem: -20, perfil: 'sonho' },
      { cursoId: 'b', melhorEdicao: 2026, melhorMedia: 740, referencia: 690, margem: 50, perfil: 'segura' },
    );
    expect(e.veredito).toContain('clássico');
  });
  it('mesmo curso nas duas opções gera alerta', () => {
    const opcao = {
      cursoId: 'a', melhorEdicao: 2026 as const, melhorMedia: 700, referencia: 690, margem: 10, perfil: 'disputa' as const,
    };
    expect(montarEstrategia(opcao, opcao).alertas.join(' ')).toContain('mesmo curso');
  });
  it('duas opções bem abaixo geram alerta de plano B', () => {
    const e = montarEstrategia(
      { cursoId: 'a', melhorEdicao: 2026, melhorMedia: 600, referencia: 800, margem: -200, perfil: 'abaixo' },
      { cursoId: 'b', melhorEdicao: 2026, melhorMedia: 610, referencia: 780, margem: -170, perfil: 'abaixo' },
    );
    expect(e.alertas.join(' ')).toContain('plano B');
  });
  it('duas opções folgadas sugerem mirar mais alto', () => {
    const e = montarEstrategia(
      { cursoId: 'a', melhorEdicao: 2026, melhorMedia: 760, referencia: 700, margem: 60, perfil: 'segura' },
      { cursoId: 'b', melhorEdicao: 2026, melhorMedia: 750, referencia: 690, margem: 60, perfil: 'segura' },
    );
    expect(e.alertas.join(' ')).toContain('mirar mais alto');
  });
});

describe('plano B (Prouni/Fies)', () => {
  const base = { mediaSimples: 680, notaRedacao: 800, rendaPorPessoaSM: 1.2, escolaPublicaOuBolsista: true };
  it('renda até 1,5 SM + escola pública = perfil integral', () => {
    const r = avaliarPlanoB(base);
    expect(r.prouniIntegral).toBe(true);
    expect(r.fies).toBe(true);
  });
  it('renda entre 1,5 e 3 SM = parcial, não integral', () => {
    const r = avaliarPlanoB({ ...base, rendaPorPessoaSM: 2.4 });
    expect(r.prouniIntegral).toBe(false);
    expect(r.prouniParcial).toBe(true);
  });
  it('renda acima de 3 SM fica fora das faixas gerais', () => {
    const r = avaliarPlanoB({ ...base, rendaPorPessoaSM: 4 });
    expect(r.prouniIntegral).toBe(false);
    expect(r.prouniParcial).toBe(false);
    expect(r.fies).toBe(false);
  });
  it('média abaixo de 450 bloqueia os dois', () => {
    const r = avaliarPlanoB({ ...base, mediaSimples: 440 });
    expect(r.prouniIntegral).toBe(false);
    expect(r.fies).toBe(false);
    expect(r.motivos.join(' ')).toContain('450');
  });
  it('redação zerada bloqueia os dois', () => {
    const r = avaliarPlanoB({ ...base, notaRedacao: 0 });
    expect(r.prouniIntegral).toBe(false);
    expect(r.fies).toBe(false);
  });
  it('sem escola pública/bolsa, Prouni sai mas Fies pode ficar', () => {
    const r = avaliarPlanoB({ ...base, escolaPublicaOuBolsista: false });
    expect(r.prouniIntegral).toBe(false);
    expect(r.fies).toBe(true);
  });
  it('melhor edição do plano B ignora redação zerada', () => {
    const notas = {
      2024: { ...notasIguais(900), redacao: 0 },
      2025: notasIguais(650),
      2026: notasIguais(700),
    };
    expect(melhorEdicaoPlanoB(notas)).toBe(2026);
  });
});

describe('desafio', () => {
  it('é determinístico para a mesma semente', () => {
    expect(gerarDesafio(42)).toEqual(gerarDesafio(42));
  });
  it('a resposta é de fato a edição de maior média ponderada', () => {
    for (const semente of [1, 7, 123, 20270115, 999999]) {
      const d = gerarDesafio(semente);
      expect(avaliarCurso(d.notas, d.curso).melhorEdicao).toBe(d.resposta);
    }
  });
  it('notas do desafio ficam entre 0 e 1000', () => {
    const d = gerarDesafio(2027);
    for (const edicao of [2024, 2025, 2026] as const) {
      for (const nota of Object.values(d.notas[edicao])) {
        expect(nota).toBeGreaterThanOrEqual(0);
        expect(nota).toBeLessThanOrEqual(1000);
      }
    }
  });
  it('acertar disputa apertada vale mais que goleada; errar vale 0', () => {
    expect(pontosDoPalpite(true, 2)).toBeGreaterThan(pontosDoPalpite(true, 50));
    expect(pontosDoPalpite(false, 2)).toBe(0);
  });
  it('nível sobe com os pontos', () => {
    expect(nivelPorPontos(0)).toContain('Primeira');
    expect(nivelPorPontos(1000)).toContain('Estrategista');
  });
});

describe('cursos de exemplo — honestidade dos dados', () => {
  it('todo curso de exemplo se declara exemplo no nome', () => {
    for (const curso of CURSOS_EXEMPLO) {
      expect(curso.nome.toLowerCase()).toContain('exemplo');
    }
  });
  it('nenhum curso promete nota de corte oficial', () => {
    for (const curso of CURSOS_EXEMPLO) {
      expect(curso.observacao.toLowerCase()).not.toContain('corte oficial é');
      expect(curso.referenciaExemplo).toBeGreaterThan(0);
    }
  });
  it('formatarNota usa vírgula decimal pt-BR', () => {
    expect(formatarNota(712.5)).toBe('712,50');
  });
});
