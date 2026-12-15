/**
 * Motor do Sisu Três Notas — lógica pura, sem DOM e sem rede.
 *
 * Regra que o jogo ensina (Sisu 2027): o candidato pode usar as notas do
 * Enem 2024, 2025 e 2026, e para cada curso vale a edição que rende a
 * MAIOR média ponderada com os pesos daquele curso. A mesma edição pode
 * vencer num curso e perder no outro — é isso que o simulador mostra.
 *
 * Honestidade dos dados: os cursos e pesos daqui são EXEMPLOS editáveis,
 * declarados como exemplo na interface. Nenhuma nota de corte oficial é
 * inventada: a "nota de referência" da estratégia é um número que a
 * própria pessoa define para treinar a decisão das 2 opções.
 */

export const AREAS = [
  { id: 'linguagens', nome: 'Linguagens', sigla: 'LIN' },
  { id: 'humanas', nome: 'Ciências Humanas', sigla: 'HUM' },
  { id: 'natureza', nome: 'Ciências da Natureza', sigla: 'NAT' },
  { id: 'matematica', nome: 'Matemática', sigla: 'MAT' },
  { id: 'redacao', nome: 'Redação', sigla: 'RED' },
] as const;

export type AreaId = (typeof AREAS)[number]['id'];
export type Notas = Record<AreaId, number>;
export type Pesos = Record<AreaId, number>;

export const EDICOES = [2024, 2025, 2026] as const;
export type Edicao = (typeof EDICOES)[number];
export type NotasPorEdicao = Record<Edicao, Notas>;

export interface CursoExemplo {
  id: string;
  nome: string;
  area: string;
  pesos: Pesos;
  /** Nota de referência de EXEMPLO para treino — nunca é corte oficial. */
  referenciaExemplo: number;
  observacao: string;
}

/**
 * Cursos de exemplo com pesos plausíveis de treino. Os pesos reais mudam
 * por instituição/curso/edição do Sisu e devem ser conferidos no termo de
 * adesão oficial; por isso todos os pesos são editáveis na tela.
 */
export const CURSOS_EXEMPLO: CursoExemplo[] = [
  {
    id: 'medicina-exemplo',
    nome: 'Medicina (exemplo)',
    area: 'Saúde',
    pesos: { linguagens: 1, humanas: 1, natureza: 3, matematica: 2, redacao: 2 },
    referenciaExemplo: 790,
    observacao: 'Exemplo de curso que pesa Natureza: quem foi bem em 2025 pode vencer aqui e perder em outro curso.',
  },
  {
    id: 'direito-exemplo',
    nome: 'Direito (exemplo)',
    area: 'Humanas aplicadas',
    pesos: { linguagens: 3, humanas: 3, natureza: 1, matematica: 1, redacao: 3 },
    referenciaExemplo: 720,
    observacao: 'Exemplo de curso que pesa Linguagens, Humanas e Redação.',
  },
  {
    id: 'engenharia-exemplo',
    nome: 'Engenharia Civil (exemplo)',
    area: 'Exatas',
    pesos: { linguagens: 1, humanas: 1, natureza: 2, matematica: 4, redacao: 1 },
    referenciaExemplo: 700,
    observacao: 'Exemplo de curso que pesa Matemática acima de tudo.',
  },
  {
    id: 'psicologia-exemplo',
    nome: 'Psicologia (exemplo)',
    area: 'Saúde / Humanas',
    pesos: { linguagens: 2, humanas: 3, natureza: 2, matematica: 1, redacao: 2 },
    referenciaExemplo: 690,
    observacao: 'Exemplo equilibrado: pequenas diferenças de edição decidem.',
  },
  {
    id: 'ciencia-computacao-exemplo',
    nome: 'Ciência da Computação (exemplo)',
    area: 'Tecnologia',
    pesos: { linguagens: 1, humanas: 1, natureza: 2, matematica: 4, redacao: 1 },
    referenciaExemplo: 730,
    observacao: 'Exemplo de curso exato disputado: Matemática manda.',
  },
  {
    id: 'pedagogia-exemplo',
    nome: 'Pedagogia (exemplo)',
    area: 'Educação',
    pesos: { linguagens: 3, humanas: 2, natureza: 1, matematica: 1, redacao: 3 },
    referenciaExemplo: 620,
    observacao: 'Exemplo de curso que valoriza leitura e escrita.',
  },
];

/** Notas de exemplo (candidata fictícia) para a primeira partida. */
export const NOTAS_EXEMPLO: NotasPorEdicao = {
  2024: { linguagens: 620, humanas: 640, natureza: 580, matematica: 690, redacao: 800 },
  2025: { linguagens: 660, humanas: 610, natureza: 760, matematica: 640, redacao: 760 },
  2026: { linguagens: 700, humanas: 680, natureza: 590, matematica: 720, redacao: 840 },
};

export function limitarNota(valor: unknown): number {
  // Só número/string convertem: objeto hostil (ex.: sem protótipo) quebra
  // Number() com TypeError — achado do fuzz A46 em 15/12/2026.
  const n = typeof valor === 'number' || typeof valor === 'string' ? Number(valor) : Number.NaN;
  if (!Number.isFinite(n)) return 0;
  return Math.min(1000, Math.max(0, Math.round(n * 10) / 10));
}

export function limitarPeso(valor: unknown): number {
  const n = typeof valor === 'number' || typeof valor === 'string' ? Number(valor) : Number.NaN;
  if (!Number.isFinite(n)) return 0;
  return Math.min(10, Math.max(0, Math.round(n * 10) / 10));
}

export function mediaPonderada(notas: Notas, pesos: Pesos): number {
  let soma = 0;
  let totalPesos = 0;
  for (const area of AREAS) {
    const peso = limitarPeso(pesos[area.id]);
    soma += limitarNota(notas[area.id]) * peso;
    totalPesos += peso;
  }
  if (totalPesos === 0) return 0;
  return Math.round((soma / totalPesos) * 100) / 100;
}

export function mediaSimples(notas: Notas): number {
  const soma = AREAS.reduce((acc, area) => acc + limitarNota(notas[area.id]), 0);
  return Math.round((soma / AREAS.length) * 100) / 100;
}

export interface ResultadoEdicao {
  edicao: Edicao;
  media: number;
  /** Diferença para a melhor edição (0 na vencedora). */
  diferencaParaMelhor: number;
}

export interface ResultadoCurso {
  cursoId: string;
  porEdicao: ResultadoEdicao[];
  melhorEdicao: Edicao;
  melhorMedia: number;
  /** Quanto a melhor edição ganha da segunda colocada. */
  vantagem: number;
  empate: boolean;
}

export function avaliarCurso(
  notas: NotasPorEdicao,
  curso: { id: string; pesos: Pesos },
): ResultadoCurso {
  const medias = EDICOES.map((edicao) => ({
    edicao,
    media: mediaPonderada(notas[edicao], curso.pesos),
  }));
  const ordenadas = [...medias].sort((a, b) => b.media - a.media || a.edicao - b.edicao);
  const melhor = ordenadas[0];
  const segunda = ordenadas[1];
  return {
    cursoId: curso.id,
    porEdicao: medias.map((m) => ({
      ...m,
      diferencaParaMelhor: Math.round((melhor.media - m.media) * 100) / 100,
    })),
    melhorEdicao: melhor.edicao,
    melhorMedia: melhor.media,
    vantagem: Math.round((melhor.media - segunda.media) * 100) / 100,
    empate: melhor.media === segunda.media,
  };
}

export function avaliarTodos(
  notas: NotasPorEdicao,
  cursos: { id: string; pesos: Pesos }[],
): ResultadoCurso[] {
  return cursos.map((curso) => avaliarCurso(notas, curso));
}

/** A edição vencedora muda de curso para curso? É a lição central do jogo. */
export function edicoesVencedoras(resultados: ResultadoCurso[]): Edicao[] {
  return [...new Set(resultados.map((r) => r.melhorEdicao))].sort();
}

/**
 * Sensibilidade: quantos pontos a média ponderada sobe se a nota de uma
 * área subir `delta` pontos, com os pesos do curso.
 */
export function ganhoPorArea(pesos: Pesos, delta = 50): Record<AreaId, number> {
  const total = AREAS.reduce((acc, a) => acc + limitarPeso(pesos[a.id]), 0);
  const ganho = {} as Record<AreaId, number>;
  for (const area of AREAS) {
    ganho[area.id] =
      total === 0 ? 0 : Math.round(((limitarPeso(pesos[area.id]) * delta) / total) * 100) / 100;
  }
  return ganho;
}

export function areaMaisValiosa(pesos: Pesos): AreaId {
  const ganho = ganhoPorArea(pesos);
  return AREAS.reduce((melhor, area) =>
    ganho[area.id] > ganho[melhor.id] ? area : melhor,
  ).id;
}

/* ------------------------------------------------------------------ */
/* Estratégia das 2 opções                                             */
/* ------------------------------------------------------------------ */

export type PerfilOpcao = 'sonho' | 'disputa' | 'segura' | 'abaixo';

export interface AvaliacaoOpcao {
  cursoId: string;
  melhorEdicao: Edicao;
  melhorMedia: number;
  referencia: number;
  /** melhorMedia − referência (positivo = acima da referência definida). */
  margem: number;
  perfil: PerfilOpcao;
}

export function classificarMargem(margem: number): PerfilOpcao {
  if (margem >= 30) return 'segura';
  if (margem >= 0) return 'disputa';
  if (margem >= -40) return 'sonho';
  return 'abaixo';
}

export function avaliarOpcao(
  notas: NotasPorEdicao,
  curso: { id: string; pesos: Pesos },
  referencia: number,
): AvaliacaoOpcao {
  const r = avaliarCurso(notas, curso);
  const margem = Math.round((r.melhorMedia - referencia) * 100) / 100;
  return {
    cursoId: curso.id,
    melhorEdicao: r.melhorEdicao,
    melhorMedia: r.melhorMedia,
    referencia,
    margem,
    perfil: classificarMargem(margem),
  };
}

export interface Estrategia {
  opcao1: AvaliacaoOpcao;
  opcao2: AvaliacaoOpcao;
  /** Leitura da combinação, em linguagem simples. */
  veredito: string;
  alertas: string[];
}

/**
 * Lê a combinação das 2 opções do Sisu. Lembra: a 2ª opção só é chamada
 * se a pessoa não passar na 1ª — por isso o par clássico é sonho + segura,
 * e duas opções "abaixo" desperdiçam a inscrição.
 */
export function montarEstrategia(opcao1: AvaliacaoOpcao, opcao2: AvaliacaoOpcao): Estrategia {
  const alertas: string[] = [];
  if (opcao1.cursoId === opcao2.cursoId) {
    alertas.push('As duas opções são o mesmo curso: você desperdiça a 2ª opção.');
  }
  if (opcao2.margem > opcao1.margem && opcao1.perfil === 'segura') {
    alertas.push(
      'Sua 2ª opção está mais folgada que a 1ª: se passar na 1ª, a 2ª nem é chamada. Considere inverter a ordem.',
    );
  }
  if (opcao1.perfil === 'abaixo' && opcao2.perfil === 'abaixo') {
    alertas.push(
      'As duas opções estão bem abaixo da referência que você definiu: troque pelo menos uma por um curso mais alcançável ou ative o plano B.',
    );
  }
  if (opcao1.perfil === 'segura' && opcao2.perfil === 'segura') {
    alertas.push(
      'As duas opções estão folgadas: dá para mirar mais alto na 1ª opção sem perder a rede de segurança.',
    );
  }
  const veredito =
    opcao1.perfil === 'sonho' && (opcao2.perfil === 'disputa' || opcao2.perfil === 'segura')
      ? 'Par clássico e saudável: 1ª opção de sonho, 2ª opção como rede de segurança.'
      : opcao1.perfil === 'disputa' && opcao2.perfil === 'segura'
        ? 'Par equilibrado: disputa real na 1ª, segurança na 2ª.'
        : opcao1.perfil === 'segura'
          ? 'Você está jogando seguro demais na 1ª opção: a 2ª quase nunca será chamada.'
          : 'Combinação arriscada: reveja as margens e o plano B antes de confirmar a inscrição.';
  return { opcao1, opcao2, veredito, alertas };
}

/* ------------------------------------------------------------------ */
/* Plano B: Prouni e Fies (regras gerais, conferir no edital)          */
/* ------------------------------------------------------------------ */

export interface EntradaPlanoB {
  /** Média simples das 5 áreas na edição escolhida. */
  mediaSimples: number;
  notaRedacao: number;
  /** Renda familiar bruta mensal por pessoa, em salários mínimos. */
  rendaPorPessoaSM: number;
  /** Fez todo o ensino médio em escola pública ou bolsista integral. */
  escolaPublicaOuBolsista: boolean;
}

export interface ResultadoPlanoB {
  prouniIntegral: boolean;
  prouniParcial: boolean;
  fies: boolean;
  motivos: string[];
}

/**
 * Regras gerais conhecidas (confirmar sempre no edital vigente):
 * Prouni e Fies pedem média ≥ 450 e redação > 0 no Enem; Prouni integral
 * até 1,5 salário mínimo por pessoa, parcial até 3; Fies até 3. O jogo
 * não promete vaga: só organiza o plano B.
 */
export function avaliarPlanoB(entrada: EntradaPlanoB): ResultadoPlanoB {
  const motivos: string[] = [];
  const mediaOk = entrada.mediaSimples >= 450;
  const redacaoOk = entrada.notaRedacao > 0;
  if (!mediaOk) motivos.push('Média simples abaixo de 450: Prouni e Fies pedem pelo menos 450.');
  if (!redacaoOk) motivos.push('Redação zerada bloqueia Prouni e Fies.');
  if (!entrada.escolaPublicaOuBolsista) {
    motivos.push(
      'Prouni é para quem fez o ensino médio em escola pública ou como bolsista integral (há outras vias no edital — confira).',
    );
  }
  const base = mediaOk && redacaoOk;
  const prouniIntegral = base && entrada.escolaPublicaOuBolsista && entrada.rendaPorPessoaSM <= 1.5;
  const prouniParcial =
    base && entrada.escolaPublicaOuBolsista && !prouniIntegral && entrada.rendaPorPessoaSM <= 3;
  const fies = base && entrada.rendaPorPessoaSM <= 3;
  if (base && entrada.rendaPorPessoaSM > 3) {
    motivos.push('Renda por pessoa acima de 3 salários mínimos: fora das faixas gerais de Prouni e Fies.');
  }
  if (prouniIntegral) motivos.push('Perfil de bolsa integral do Prouni (renda até 1,5 SM por pessoa).');
  if (prouniParcial) motivos.push('Perfil de bolsa parcial do Prouni (renda até 3 SM por pessoa).');
  if (fies) motivos.push('Perfil geral do Fies (renda até 3 SM por pessoa) — financiamento, não bolsa.');
  return { prouniIntegral, prouniParcial, fies, motivos };
}

/** Melhor edição para o plano B: maior média simples com redação > 0. */
export function melhorEdicaoPlanoB(notas: NotasPorEdicao): Edicao {
  let melhor: Edicao = 2026;
  let melhorMedia = -1;
  for (const edicao of EDICOES) {
    const media = mediaSimples(notas[edicao]);
    if (notas[edicao].redacao > 0 && media > melhorMedia) {
      melhorMedia = media;
      melhor = edicao;
    }
  }
  return melhor;
}

/* ------------------------------------------------------------------ */
/* Desafio (modo jogo): prever a edição vencedora                      */
/* ------------------------------------------------------------------ */

export interface Desafio {
  curso: CursoExemplo;
  notas: NotasPorEdicao;
  resposta: Edicao;
  vantagem: number;
}

/** Gera um desafio determinístico a partir de uma semente (sem rede). */
export function gerarDesafio(semente: number): Desafio {
  let estado = Math.abs(Math.floor(semente)) % 2147483647 || 1;
  const proximo = () => {
    estado = (estado * 48271) % 2147483647;
    return estado / 2147483647;
  };
  const curso = CURSOS_EXEMPLO[Math.floor(proximo() * CURSOS_EXEMPLO.length)];
  const notas = {} as NotasPorEdicao;
  for (const edicao of EDICOES) {
    const forte = AREAS[Math.floor(proximo() * AREAS.length)].id;
    const base = 540 + proximo() * 140;
    const registro = {} as Notas;
    for (const area of AREAS) {
      const bonus = area.id === forte ? 90 + proximo() * 70 : 0;
      registro[area.id] = limitarNota(base + proximo() * 90 + bonus);
    }
    notas[edicao] = registro;
  }
  const resultado = avaliarCurso(notas, curso);
  return { curso, notas, resposta: resultado.melhorEdicao, vantagem: resultado.vantagem };
}

export function pontosDoPalpite(acertou: boolean, vantagem: number): number {
  if (!acertou) return 0;
  // Acertar uma disputa apertada vale mais que acertar uma goleada.
  if (vantagem < 5) return 150;
  if (vantagem < 20) return 100;
  return 60;
}

export function nivelPorPontos(pontos: number): string {
  if (pontos >= 900) return 'Estrategista do Sisu';
  if (pontos >= 600) return 'Quase lá: leitura fina de pesos';
  if (pontos >= 350) return 'Bom olho para edição vencedora';
  if (pontos >= 150) return 'Aquecendo para janeiro';
  return 'Primeira inscrição';
}

export function formatarNota(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
