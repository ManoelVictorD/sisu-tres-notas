# Modelo de ameaças — Sisu Três Notas

Jogo web 100% local (React + Vite, GitHub Pages): sem back-end, sem conta,
sem dado de usuário em servidor. Baseline aplicada: seção 1 + seção 3
(site estático / jogo single-player local) de
`seguranca-baseline-projetos.md` (v2.21).

## Superfícies e fronteiras

- **Entrada do usuário:** notas, pesos, referência e renda digitados na
  tela. Tudo é limitado/saneado no motor (`limitarNota`, `limitarPeso`) e
  no armazenamento (`sanitizarEstado`): valor fora da faixa, NaN, texto ou
  JSON corrompido nunca quebra nem produz média absurda.
- **Persistência:** `localStorage` no aparelho da pessoa. Sem segredo,
  sem token, sem dado pessoal além das notas que ela mesma digitou.
  Botão de apagar na aba "Regras e fontes".
- **Rede:** nenhuma chamada de rede em tempo de execução. Fontes
  auto-hospedadas (Fontsource), sem CDN, sem rastreador. CSP via `<meta>`
  restritiva (`default-src 'self'`), sem diretiva válida só por header na
  meta (console silencioso, A39) e frame-buster em JS como compensação de
  framing no Pages.
- **Conteúdo:** risco principal é **desinformação** — ensinar regra errada
  ou inventar nota de corte. Mitigação: cursos/pesos declarados como
  exemplo editável, referência definida pela pessoa, avisos de confirmar
  no edital e testes que travam essas declarações.
- **Cadeia de suprimentos:** dependências fixadas em lockfile, `npm audit`
  bloqueante, Socket Firewall, Dependabot (alerts + security updates +
  version updates com cooldown de 7 dias), actions fixadas por SHA com
  `actions.lock` verificado em CI, Gitleaks com trava A51, TruffleHog
  `--results=verified,unknown`, Trivy, Semgrep + CodeQL
  `security-extended` com SARIF, ZAP DAST contra o site publicado, OSSF
  Scorecard, dependency review em PRs, SBOM CycloneDX como artefato.
- **CI:** permissões mínimas por job, `persist-credentials: false`,
  timeout em todo job, zizmor auditando os workflows.

## Canary A49

  token foi tentada pela rota web (canarytokens.org, tipo web bug) e
  bloqueada pela política do ambiente de execução (POST negado, HTTP 403
  `policy_denied`), sem token emitido. Nenhuma URL de canário de outro
  repositório foi reutilizada e nenhuma URL de canário foi acessada. O
  plantio (URL https neste arquivo + README + workflow `canary-trava`
  com entrada em `workflows:` e `dependencies:` do `actions.lock`)
  entra em commit próprio assim que a geração for possível — sem o token,
  a trava reprovaria o CI por construção, por isso ela também aguarda o
  plantio.

## Cobertura por catálogo (A57–A64)

- **A57 — Catálogo de ameaças:** superfícies acima mapeadas contra o
  catálogo (injeção, XSS, supply-chain, segredo vazado, clickjacking,
  desinformação de conteúdo, clone para golpe). Sem back-end, injeção
  SQL/auth/RLS são N/A por superfície inexistente.
- **A58 — ASVS por risco:** nível compatível com jogo local sem dado
  sensível: validação de entrada, CSP, sem segredo, dependências
  auditadas. Autenticação/sessão: N/A (sem conta).
- **A59 — LLM/agente:** o jogo não usa IA em runtime nem recebe instrução
  de terceiros; prompt injection é N/A por superfície inexistente.
- **A60 — KEV/ameaça nova:** Dependabot + audit + Socket cobrem CVE/KEV
  das dependências; varredura diária do programa atualiza a baseline.
- **A61 — SLSA/proveniência:** build reproduzível a partir do lockfile no
  CI do GitHub, SBOM CycloneDX publicado como artefato; sem artefato de
  release binário.
- **A62 — Superfícies:** web estática apenas; sem API, sem webhook, sem
  upload, sem container, sem firmware — itens correspondentes são N/A por
  superfície inexistente, não por improbabilidade.
- **A63 — Humano:** risco de a pessoa confiar em exemplo como se fosse
  regra oficial mitigado por declarações na tela, no README e em testes.
- **A64 — Resposta exercitada:** plano em `docs/INCIDENT-RESPONSE.md`
  (site fora do ar, conteúdo adulterado, vulnerabilidade, dependência
  vulnerável, clone para golpe) e uptime horário com issue de alerta.

## O que este projeto NÃO faz

- Não acessa o Sisu/Prouni/Fies, não faz inscrição, não consulta nota de
  corte, não guarda dado em servidor, não pede senha/CPF/pagamento.

## Decisão registrada — alerta CodeQL js/clear-text-storage (15/12/2026)

Alerta CodeQL nº 6 (high, `src/lib/storage.ts`): o que grava em localStorage é
nota/peso/ponto do simulador, sem conta, sem rede, sem credencial/CPF, com
sanitização completa na leitura (`sanitizarEstado`) e aviso ao usuário.
Decisão: manter minimização + local-only + sanitização (não cifrar estado sem
segredo, que daria falsa sensação de proteção sem chave fora do aparelho) e
dispensar o alerta com esta justificativa escrita — nunca alerta ignorado em
silêncio. Re-verificação: dono Pôti, próxima auditoria; se um dia houver conta
ou dado sensível, cifrar como agenda-simples faz.

## Canary token (A49)

Tripwire de deteccao plantado neste repositorio (URL unica no README e no
THREAT-MODEL). Nunca acessar para testar — acessar dispara o alarme.

https://canarytokens.com/images/about/vdbp9a6hex28at2zivbd33q7q/contact.php
