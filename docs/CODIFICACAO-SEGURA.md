# Padrão de codificação segura: Sisu Três Notas

Versão 1, 31/12/2026. Referência: NIST SP 800-218 (SSDF 1.1),
prática PW.5.1, padrão de codificação segura por linguagem.

## TypeScript do jogo e do simulador (src/, tests/)

1. Nota e peso digitados passam por `limitarNota` e `limitarPeso`
   em `src/lib/engine.ts`; valor fora da faixa é contido, nunca
   quebra a média nem vira número inventado.
2. Curso e peso de exemplo são editáveis e rotulados como exemplo;
   nenhuma nota de corte é inventada pelo código.
3. O que fica guardado no navegador é só a estratégia de quem joga,
   no próprio aparelho, com caminho de apagar; nada sai da máquina.
4. Saída para a tela passa pelo React, que escapa texto;
   `dangerouslySetInnerHTML` é proibido neste repositório.
5. Erro de entrada vira aviso curto na tela, sem pilha e sem dado
   de quem usa em registro de console.

## Ferramenta que cobra o padrão

ESLint com `eslint.config.js`, `tsc` estrito e
`scripts/format-check.mjs` no CI. O teste
`tests/esp-2026-12-31.test.ts` confere a presença das peças.
