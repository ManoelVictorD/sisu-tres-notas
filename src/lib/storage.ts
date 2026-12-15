/**
 * Persistência local (localStorage) com validação defensiva: dado
 * corrompido, de versão antiga ou adulterado nunca quebra o jogo —
 * volta para os exemplos. Nada sai do aparelho (sem rede, sem conta).
 */
import {
  AREAS,
  CURSOS_EXEMPLO,
  EDICOES,
  NOTAS_EXEMPLO,
  limitarNota,
  limitarPeso,
  type Notas,
  type NotasPorEdicao,
  type Pesos,
} from './engine';

export interface EstadoSalvo {
  notas: NotasPorEdicao;
  pesosPorCurso: Record<string, Pesos>;
  referencias: Record<string, number>;
  opcao1: string;
  opcao2: string;
  pontos: number;
  acertos: number;
  tentativas: number;
}

const CHAVE = 'sisu-tres-notas:v1';

export function estadoPadrao(): EstadoSalvo {
  const pesosPorCurso: Record<string, Pesos> = {};
  const referencias: Record<string, number> = {};
  for (const curso of CURSOS_EXEMPLO) {
    pesosPorCurso[curso.id] = { ...curso.pesos };
    referencias[curso.id] = curso.referenciaExemplo;
  }
  return {
    notas: structuredClone(NOTAS_EXEMPLO),
    pesosPorCurso,
    referencias,
    opcao1: CURSOS_EXEMPLO[0].id,
    opcao2: CURSOS_EXEMPLO[3].id,
    pontos: 0,
    acertos: 0,
    tentativas: 0,
  };
}

function sanitizarNotas(bruto: unknown, padrao: Notas): Notas {
  const registro = (bruto ?? {}) as Record<string, unknown>;
  const notas = {} as Notas;
  for (const area of AREAS) {
    notas[area.id] =
      registro[area.id] === undefined ? padrao[area.id] : limitarNota(registro[area.id]);
  }
  return notas;
}

function sanitizarPesos(bruto: unknown, padrao: Pesos): Pesos {
  const registro = (bruto ?? {}) as Record<string, unknown>;
  const pesos = {} as Pesos;
  for (const area of AREAS) {
    pesos[area.id] =
      registro[area.id] === undefined ? padrao[area.id] : limitarPeso(registro[area.id]);
  }
  return pesos;
}

function numeroSeguro(bruto: unknown, padrao: number, maximo: number): number {
  const n = typeof bruto === 'number' || typeof bruto === 'string' ? Number(bruto) : Number.NaN;
  if (!Number.isFinite(n) || n < 0) return padrao;
  return Math.min(maximo, Math.floor(n));
}

export function sanitizarEstado(bruto: unknown): EstadoSalvo {
  const padrao = estadoPadrao();
  if (!bruto || typeof bruto !== 'object') return padrao;
  const dados = bruto as Record<string, unknown>;

  const notasBrutas = (dados.notas ?? {}) as Record<string, unknown>;
  const notas = {} as NotasPorEdicao;
  for (const edicao of EDICOES) {
    notas[edicao] = sanitizarNotas(notasBrutas[String(edicao)], NOTAS_EXEMPLO[edicao]);
  }

  const pesosBrutos = (dados.pesosPorCurso ?? {}) as Record<string, unknown>;
  const refsBrutas = (dados.referencias ?? {}) as Record<string, unknown>;
  const pesosPorCurso: Record<string, Pesos> = {};
  const referencias: Record<string, number> = {};
  for (const curso of CURSOS_EXEMPLO) {
    pesosPorCurso[curso.id] = sanitizarPesos(pesosBrutos[curso.id], curso.pesos);
    const refBruta = refsBrutas[curso.id];
    const ref = typeof refBruta === 'number' || typeof refBruta === 'string' ? Number(refBruta) : Number.NaN;
    referencias[curso.id] =
      Number.isFinite(ref) && ref >= 0 && ref <= 1000 ? ref : curso.referenciaExemplo;
  }

  const idsValidos = new Set(CURSOS_EXEMPLO.map((c) => c.id));
  return {
    notas,
    pesosPorCurso,
    referencias,
    opcao1: typeof dados.opcao1 === 'string' && idsValidos.has(dados.opcao1) ? dados.opcao1 : padrao.opcao1,
    opcao2: typeof dados.opcao2 === 'string' && idsValidos.has(dados.opcao2) ? dados.opcao2 : padrao.opcao2,
    pontos: numeroSeguro(dados.pontos, 0, 1_000_000),
    acertos: numeroSeguro(dados.acertos, 0, 100_000),
    tentativas: numeroSeguro(dados.tentativas, 0, 100_000),
  };
}

export function carregarEstado(storage: Storage | undefined = globalThis.localStorage): EstadoSalvo {
  try {
    const texto = storage?.getItem(CHAVE);
    if (!texto) return estadoPadrao();
    return sanitizarEstado(JSON.parse(texto));
  } catch {
    return estadoPadrao();
  }
}

export function salvarEstado(
  estado: EstadoSalvo,
  storage: Storage | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    // Armazenamento cheio/bloqueado: o jogo continua em memória.
  }
}

export function limparEstado(storage: Storage | undefined = globalThis.localStorage): void {
  try {
    storage?.removeItem(CHAVE);
  } catch {
    // Sem armazenamento: nada a limpar.
  }
}
