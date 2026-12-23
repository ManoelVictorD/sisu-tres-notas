# Runbook de operação: sisu-tres-notas

Procedimento derivado do README, dos workflows em `.github/workflows/`
e de `docs/SLO.md` e `docs/ROLLBACK.md` deste repositório. Nada aqui
foi inventado: sem endpoint, contato ou etapa que o repositório não
tenha. A URL do canário de segurança nunca é acessada nem citada
neste roteiro.

## Escopo

Jogo e simulador em pt-BR para treinar a escolha entre as notas do Enem de 2024, 2025 e 2026 no Sisu 2027, publicado em https://manoelvictord.github.io/sisu-tres-notas/. Cursos e pesos são exemplos declarados e editáveis, nenhuma nota de corte oficial é inventada e o jogo não promete vaga. Tudo é local: notas e pontos ficam só no aparelho.

## Subida local

Requer Node.js 24.24.0 ou mais novo, como pede o README.

```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
```

## Publicação

Push na branch principal dispara `ci.yml`, `canary-trava.yml`, `elevacao-esp.yml`, `fuzz.yml`, `mutacao.yml`, `pre-commit.yml`, `scorecard.yml`, `secret-scan.yml`, `socket.yml` e `zap.yml`. O workflow `pages.yml` publica o jogo e `release.yml` cuida das releases.
Não publique com CI vermelho.

## Saúde e verificação

Confira `uptime.yml`, o jogo abrindo com console limpo, a média ponderada das três edições por curso e o pódio indicando a edição vencedora com a vantagem calculada.
O `docs/SLO.md` pede demonstração e serviço disponíveis e íntegros,
com orçamento de erro mensal de 1% das verificações de uptime.
Falha de uptime só fecha com recuperação verificada, nunca por
silêncio.

## Incidente

- Média ou pódio errado: reproduza com as três notas e os pesos do curso antes de mexer no motor; peso real é por instituição e curso, no termo de adesão oficial.
- Regra do Sisu, Prouni ou Fies mudada: atualize a regra geral com fonte e data e registre no `CHANGELOG.md`, mantendo o aviso de confirmar no edital vigente.
- Roteiro geral em `docs/INCIDENT-RESPONSE.md`.
- Registre o observado, o commit em produção e o horário antes de
  corrigir. Correção entra pelo fluxo normal, com CI verde, nunca por
  edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md`.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela: no Pages, redeploy do commit da tag; no
  serviço, a imagem ou o binário da release, sem tocar dado do
  usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois: demonstração abrindo, console limpo e suíte
  verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.
- Exercite este roteiro a cada release maior, como pede
  `docs/ROLLBACK.md`.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona do repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo fora de `SUPPORT.md` e `docs/SLO.md`.
