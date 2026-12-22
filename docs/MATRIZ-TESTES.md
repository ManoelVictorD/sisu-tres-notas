# Matriz de testes — Sisu Três Notas (baseline A65)

Cobertura por camada: evidência executável ou N/A justificado por
**superfície inexistente** (nunca por improbabilidade). Jogo web
estático, 100% local, sem back-end, sem conta, sem dado em servidor.

| # | Camada | Estado | Evidência / justificativa |
|---|--------|--------|---------------------------|
| 1 | Unidade | ✅ | `tests/engine.test.ts` (38) + `tests/storage.test.ts` (10) |
| 2 | Componente | ✅ | `tests/App.test.tsx` (7) com Testing Library |
| 3 | Integração | ✅ | App + motor + storage juntos nos testes de interface (editar nota recalcula) |
| 4 | Contrato/API | N/A | Sem API própria nem consumo de API em runtime |
| 5 | Sistema | ✅ | Build Vite + preview servido e navegado pelo console-check |
| 6 | E2E/UI | ✅ | `scripts/console-check.mjs`: editar nota, apostar no desafio, revelar, 4 abas |
| 7 | Acessibilidade | evidência | axe-core 4.14.1 via scripts/elevacao-ui.mjs no CI (job elevacao), teto ratchet 1 violação(ões) critical/serious — violação conhecida aguardando pausa de design 16/12 10:26, sem mudança de interface nesta onda; próxima subida: zerar após a pausa |
| 8 | Visual | ✅ | visual-regression desktop 1280x800 contra baseline versionada tests/visual-regression/baseline.png (scripts/elevacao-ui.mjs, diff máx 2%, animações desligadas, canvas mascarado) + snapshot estrutural na suíte; atualização de baseline só com revisão visual registrada |
| 9 | Performance | evidência | performance budget em scripts/elevacao-ui.json: 349000 bytes / 30000ms (medido 278973 bytes na elevação + margem), estouro reprova o CI (job elevacao) |
| 10 | Carga | N/A | Sem servidor; hospedagem estática do GitHub Pages |
| 11 | Estresse | N/A | Sem servidor nem fila; cálculo local O(cursos × edições) |
| 12 | Soak | N/A | Sessão curta no navegador, sem processo de longa duração |
| 13 | Spike | N/A | Sem back-end para receber pico |
| 14 | SAST | ✅ | Semgrep `--severity ERROR --error` + CodeQL `security-extended` com SARIF no CI |
| 15 | DAST | ✅ | ZAP baseline contra o site publicado, gate em HIGH |
| 16 | IAST | N/A | Sem servidor instrumentável; SAST+DAST cobrem a superfície |
| 17 | SCA | ✅ | `npm audit --audit-level=high`, Trivy fs, Socket Firewall, Dependabot |
| 18 | Secret scan | ✅ | Gitleaks histórico completo com trava A51 + TruffleHog verified,unknown |
| 19 | Fuzz | ✅ | Job de fuzz no CI (`.github/workflows/fuzz.yml`, harness `fuzz/fuzz-motor-storage.ts`, FUZZ_RUNS=5000, RNG determinístico) sobre motor e storage; entradas extremas também nos testes unitários (A46, 15/12/2026) |
| 20 | Pentest | ✅ | `docs/TESTE-ADVERSARIO.md` (vetores tentados e desprovados) |
| 21 | Mutação | evidência | mutação dirigida scripts/mutation-check.mjs (3 mutantes nomeados no módulo crítico, break 100%), job elevacao do CI + workflow mutacao.yml semanal; próxima subida: ampliar mutantes/módulos |
| 22 | Property-based | evidência | Gerador com semente fixa sobre o motor em `tests/property-based.test.ts`, executando no CI (`npm test`): 600 casos por propriedade, média entre mínimo e máximo, monotonicidade, escala de pesos, edição vencedora como máximo, ganho por área ordenado pelo peso, limitadores e sanitização sem lançar (ESP-14, 22/12/2026) |
| 23 | Snapshot | evidência | snapshot estrutural da página na suíte (elevacao.test.ts, __snapshots__ versionado) + baseline visual PNG versionada; snapshot local sincronizado com .git/HEAD conferido contra o remoto (A90) |
| 24 | Compatibilidade | ✅ | Navegadores modernos (ES2022); sem API exótica |
| 25 | Dispositivo/responsivo | ✅ | Grades que colapsam, tabelas com `overflow-x-auto`, viewport meta |
| 26 | Offline/PWA | N/A | Sem service worker por decisão registrada (A29); página carregada funciona sem rede |
| 27 | Migração/dados | ✅ | `sanitizarEstado`: dado de versão antiga/corrompido volta ao padrão |
| 28 | Backup/restore | N/A | Sem dado em servidor; estado local apagável e recriável |
| 29 | Caos | N/A | Sem dependência externa em runtime para derrubar |
| 30 | Observabilidade | ✅ | Uptime horário com issue de alerta; console silencioso verificado (A39) |
| 31 | Aceitação | ✅ | Fluxos do enunciado: 3 edições por curso, estratégia 2 opções, plano B |
| 32 | Regressão | ✅ | Suíte completa roda em todo push/PR no CI |
| 33 | Smoke | ✅ | Console-check confirma montagem real (não só HTTP 200) |
| 34 | Exploratório | ✅ | Teste adversário documentado |
| 35 | i18n | N/A | Produto em pt-BR por definição; números formatados pt-BR |
| 36 | Usabilidade | ✅ | Linguagem simples, exemplo editável, avisos onde o olho bate |
| 37 | LGPD | ✅ | Nenhum dado sai do aparelho; sem conta, sem rastreador, apagar em 1 clique |
| 38 | Firmware/HIL | N/A | Sem hardware |
| 39 | Supply-chain | ✅ | Actions por SHA + `actions.lock`, zizmor, Scorecard, SBOM CycloneDX |
| 40 | Conteúdo/honestidade | ✅ | Testes exigem "exemplo" no curso e "não é nota de corte oficial" na tela |

Total: 55 testes automatizados (`npm test`), lint, typecheck e build no
CI; console 0 mensagens verificado local e no CI.

## Elevação onda 7 — 16/12/2026 (piso v2.28 A81–A90, regras 46–48, F61–F71)

- Coverage (A82): @vitest/coverage-v8, medido statements/branches/functions/lines
  90,87/85,65/85,22/93,63, thresholds ratchet [90, 85, 85, 93] na config do Vitest; CI roda
  `npm run test:coverage`. Meta de subida: 90/85/90/90.
- Mutação (A83), axe (A84), visual (A85) e performance (A86): comandos nas
  linhas da matriz acima; tudo ferramenta real que reprova no CI, nunca menção.
- Frescor de dados (A87): N/A por superfície inexistente: sem arquivos de dados externos que envelhecem (dados sintéticos/versionados no código); detector piso-frescor-dados N/A.
- innerHTML (A88): nenhuma atribuição dinâmica em src (confirmado no remoto;
  guarda automatizada em elevacao.test.ts reprova innerHTML/eval novo).
- Monolito de UI (A89): nenhum arquivo de UI >800 linhas (guarda na suíte);
  nenhuma extração/mudança de interface nesta onda (pausa de design 10:26).
- Snapshot local (A90): clone com .git em ~/workspace/github-repos/sisu-tres-notas,
  HEAD conferido contra o remoto após o push.
- Restante honesto registrado na onda 7; a linha de property-based foi
  fechada depois, na passada ESP-14 de 22/12/2026 (ver seção final).
- Correção CI 16/12 (não-visual): visual-regression reprovou no runner
  (diff 4,404% > 2%, scrollbar/hinting do Chrome do runner). Script
  endurecido (hide-scrollbars, font-render-hinting=none, disable-lcd-text,
  escala 1, colorScheme light, document.fonts.ready), baseline regenerada
  com revisão visual registrada (mesma UI), diff local 0,000%,
  axe 1 grave = teto ratchet conhecido.
- Correção CI 16/12, HEAD de design 5854dbe (não-visual, preventiva —
  classe provada preco 4,499%/phishing 17,175%): baseline visual
  regenerada sobre a UI atual com revisão visual registrada, script
  já endurecido, sem tocar interface; diff local 0,000%, axe 1 grave(s)
  = teto ratchet conhecido.

## Resolução ESP-14 QA — 2026-12-21 (ordem do Manoel: tudo integral)

Linhas GAP fechadas nesta passada: 1 (1 com teste novo executando no CI, 0 com evidência real já existente citada na linha, 0 N/A justificado por superfície inexistente). Nenhuma linha virou evidência sem teste executando ou artefato/job citado.

## Fechamento ESP-14 de 22/12/2026 (frente B2)

Linha 22 (property-based) fechada com teste novo executando no CI:
`tests/property-based.test.ts` gera casos com semente fixa sobre o
motor real, sem biblioteca nova. A seção de 21/12/2026 acima declarava
o fechamento, mas a linha 22 ainda constava como GAP; esta passada
corrige a linha com a prova que executa.
