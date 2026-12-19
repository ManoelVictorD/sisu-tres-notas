# Sisu Três Notas

**Jogue agora:** https://manoelvictord.github.io/sisu-tres-notas/

O Sisu 2027 aceita as notas do Enem **2024, 2025 e 2026** — e, para cada
curso, vale a edição que rende a **maior média ponderada** com os pesos
daquele curso. O problema: a mesma edição pode vencer num curso e perder
no outro, e a janela de inscrição de janeiro é curta demais para descobrir
isso na hora.

O **Sisu Três Notas** é um jogo/simulador em pt-BR para treinar essa
decisão antes:

1. **Suas três notas** — digite os boletins das três edições (começa com
   uma candidata fictícia de exemplo).
2. **Qual edição vence em cada curso** — 6 cursos de exemplo com pesos
   editáveis; o pódio mostra a média ponderada de cada edição, a vantagem
   da vencedora e quanto cada área rende (+50 pontos numa área = quanto na
   média).
3. **Estratégia das 2 opções** — monte o par (sonho + rede de segurança),
   com margem contra uma nota de referência **que você define**.
4. **Desafio** — aposte em qual edição vence para um candidato fictício;
   disputa apertada vale mais pontos.
5. **Plano B** — Prouni (bolsa integral/parcial) e Fies pelas regras
   gerais de renda, média mínima e redação, para ninguém ficar sem plano.

## Captura de tela

![Captura de tela da interface do projeto](tests/visual/baseline-desktop.png)

## Honestidade dos dados

- Cursos e pesos são **exemplos declarados e editáveis** — peso real é por
  instituição/curso e está no termo de adesão oficial do Sisu.
- **Nenhuma nota de corte oficial é inventada.** A "nota de referência" é
  um número que a própria pessoa define para treinar; corte de verdade só
  existe durante a inscrição.
- Regras gerais de Prouni/Fies são apresentadas como regra geral, com
  aviso para confirmar no edital vigente. O jogo não promete vaga.

## Privacidade

100% local: sem servidor, sem conta, sem rastreador. Notas e pontos ficam
só no seu aparelho (`localStorage`) e podem ser apagados na aba "Regras e
fontes". Nenhum dado sai do navegador.

## Como rodar localmente

Requer Node.js 24.24.0 ou mais novo (patch de segurança vigente).

```bash
npm ci
npm run dev        # desenvolvimento
npm test           # 55 testes (motor, armazenamento e interface)
npm run lint       # ESLint
npm run build      # build de produção (dist/)
npm run console-check -- http://127.0.0.1:4173/sisu-tres-notas/
```

## Arquitetura

- `src/lib/engine.ts` — motor puro e testado: média ponderada por
  edição/curso, melhor edição, sensibilidade por área, estratégia das 2
  opções, plano B Prouni/Fies e gerador determinístico de desafios.
- `src/lib/storage.ts` — persistência local com validação defensiva
  (dado corrompido/adulterado volta ao exemplo, nunca quebra).
- `src/App.tsx` — interface (identidade própria "quadro de sala de aula":
  verde-quadro, giz, marca-texto; Fraunces + Space Grotesk, fontes
  auto-hospedadas via Fontsource, sem CDN).
- Detalhes em [docs/architecture.md](docs/architecture.md) e cobertura de
  testes em [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Segurança

Baseline de segurança aplicada (site estático/jogo local): CI com lint,
testes, build, `npm audit` bloqueante, Gitleaks com trava de configuração,
TruffleHog, Trivy, Semgrep + CodeQL `security-extended` com SARIF, Socket
Firewall, ZAP DAST, OSSF Scorecard, actions fixadas por SHA com
`actions.lock`, CSP via `<meta>` (Pages não permite header) + frame-buster,
console do navegador totalmente silencioso verificado em CI, Dependabot
com cooldown, `security.txt`, reporte privado de vulnerabilidades.
Modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md); como reportar em
[SECURITY.md](SECURITY.md); resposta a incidentes em
[docs/INCIDENT-RESPONSE.md](docs/INCIDENT-RESPONSE.md).

  geração do token foi tentada em 15/12/2026 pela rota web
  (canarytokens.org) e bloqueada pela política do ambiente de execução
  (POST negado, HTTP 403), sem token emitido. Nenhuma URL de canário de
  outro projeto foi reutilizada e nenhuma URL foi acessada. O plantio
  (URL https no README + THREAT-MODEL + trava em CI) entra em commit
  próprio assim que a geração for possível.

## Próximos passos / Roadmap

- Importar pesos reais a partir do termo de adesão que a pessoa colar
  (sem raspar site oficial).
- Modo "semana da inscrição": simular a margem dia a dia com referência
  móvel definida pela pessoa.
- Compartilhar o plano (2 opções + plano B) como imagem gerada localmente.

## Licença

MIT — ver [LICENSE](LICENSE). Projeto educativo gratuito; não é o site
oficial do Sisu, do Prouni ou do Fies. Inscrição de verdade, só nos canais
oficiais do MEC.

## Canary token (A49)

Tripwire de deteccao plantado neste repositorio (URL unica no README e no
THREAT-MODEL). Nunca acessar para testar — acessar dispara o alarme.

https://canarytokens.com/images/about/vdbp9a6hex28at2zivbd33q7q/contact.php

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
