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
| 7 | Acessibilidade | ✅ | Rótulos `aria-label` em todos os campos, `role=tab`, foco visível, `prefers-reduced-motion` |
| 8 | Visual | ✅ | Identidade própria conferida no build; layout responsivo (tabelas com rolagem horizontal) |
| 9 | Performance | ✅ | Bundle único ~222 kB (gzip ~69 kB), fontes auto-hospedadas, sem rede em runtime |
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
| 21 | Mutação | GAP | Superfície existe: GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte) — antes N/A por desproporcionalidade, corrigido em 15/12/2026 (A65) |
| 22 | Property-based | GAP | Superfície existe e o desafio determinístico é só evidência parcial: GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte) até property-based formal na suíte (A65, 15/12/2026) |
| 23 | Snapshot | GAP | Superfície existe: GAP nomeado (dono Pôti, prazo 2026-12-21, re-verificação na auditoria seguinte); asserts semânticos atuais não são snapshot (A65, 15/12/2026) |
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
