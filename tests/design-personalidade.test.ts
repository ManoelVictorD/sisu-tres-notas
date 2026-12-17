import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const css = readFileSync('src/index.css', 'utf8');
describe('personalidade — refinamento 17/12/2026', () => {
  it('quadro de giz próprio, sem camada parametrizada da onda 3', () => {
    expect(css).toContain('Refinamento de personalidade');
    expect(css).toContain('border-bottom: 3px dashed');
    expect(css).not.toContain('#1d4ed8');
  });
});
