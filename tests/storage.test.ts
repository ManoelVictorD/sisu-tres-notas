import { describe, expect, it } from 'vitest';
import { CURSOS_EXEMPLO, NOTAS_EXEMPLO } from '../src/lib/engine';
import {
  carregarEstado,
  estadoPadrao,
  limparEstado,
  salvarEstado,
  sanitizarEstado,
} from '../src/lib/storage';

function storageFalso(inicial: Record<string, string> = {}): Storage {
  const mapa = new Map(Object.entries(inicial));
  return {
    get length() {
      return mapa.size;
    },
    clear: () => mapa.clear(),
    getItem: (k: string) => mapa.get(k) ?? null,
    key: (i: number) => [...mapa.keys()][i] ?? null,
    removeItem: (k: string) => void mapa.delete(k),
    setItem: (k: string, v: string) => void mapa.set(k, v),
  } as Storage;
}

describe('storage', () => {
  it('sem dado salvo, volta ao exemplo', () => {
    expect(carregarEstado(storageFalso()).notas).toEqual(NOTAS_EXEMPLO);
  });
  it('JSON corrompido não quebra: volta ao exemplo', () => {
    const s = storageFalso({ 'sisu-tres-notas:v1': '{quebrado' });
    expect(carregarEstado(s).pontos).toBe(0);
  });
  it('salvar e carregar preserva notas e pontos', () => {
    const s = storageFalso();
    const estado = estadoPadrao();
    estado.notas[2026].matematica = 888;
    estado.pontos = 320;
    salvarEstado(estado, s);
    const lido = carregarEstado(s);
    expect(lido.notas[2026].matematica).toBe(888);
    expect(lido.pontos).toBe(320);
  });
  it('nota adulterada acima de 1000 é limitada', () => {
    const estado = sanitizarEstado({ notas: { 2026: { matematica: 99999 } } });
    expect(estado.notas[2026].matematica).toBe(1000);
  });
  it('peso adulterado é limitado a 10', () => {
    const id = CURSOS_EXEMPLO[0].id;
    const estado = sanitizarEstado({ pesosPorCurso: { [id]: { natureza: 500 } } });
    expect(estado.pesosPorCurso[id].natureza).toBe(10);
  });
  it('opção com curso inexistente volta ao padrão', () => {
    const estado = sanitizarEstado({ opcao1: 'curso-que-nao-existe' });
    expect(estado.opcao1).toBe(estadoPadrao().opcao1);
  });
  it('pontos negativos ou absurdos são saneados', () => {
    expect(sanitizarEstado({ pontos: -5 }).pontos).toBe(0);
    expect(sanitizarEstado({ pontos: 10 ** 12 }).pontos).toBeLessThanOrEqual(1_000_000);
  });
  it('referência fora da faixa volta ao exemplo', () => {
    const id = CURSOS_EXEMPLO[0].id;
    const estado = sanitizarEstado({ referencias: { [id]: 5000 } });
    expect(estado.referencias[id]).toBe(CURSOS_EXEMPLO[0].referenciaExemplo);
  });
  it('limpar remove o estado salvo', () => {
    const s = storageFalso();
    salvarEstado(estadoPadrao(), s);
    limparEstado(s);
    expect(s.getItem('sisu-tres-notas:v1')).toBeNull();
  });
  it('storage que lança exceção não quebra carregar/salvar', () => {
    const quebrado = {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('cheio');
      },
      removeItem: () => {
        throw new Error('bloqueado');
      },
    } as unknown as Storage;
    expect(() => carregarEstado(quebrado)).not.toThrow();
    expect(() => salvarEstado(estadoPadrao(), quebrado)).not.toThrow();
    expect(() => limparEstado(quebrado)).not.toThrow();
  });
});
