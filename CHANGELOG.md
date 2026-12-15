# Changelog

Todas as mudanças relevantes deste projeto são registradas aqui.
Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [1.0.0] — 2026-12-15

### Adicionado

- Simulador das três edições do Enem (2024, 2025, 2026) por curso/pesos:
  média ponderada, edição vencedora, vantagem e sensibilidade por área.
- 6 cursos de exemplo declarados e editáveis (pesos e referência), sem
  nota de corte oficial inventada.
- Estratégia das 2 opções com margem, perfil (sonho/disputa/segura) e
  alertas de combinação.
- Modo Desafio: apostar na edição vencedora de candidato fictício, com
  pontos por dificuldade e níveis.
- Plano B Prouni/Fies pelas regras gerais (renda, média ≥ 450, redação
  > 0), com aviso de confirmar no edital.
- Persistência local validada (localStorage), identidade própria
  "quadro de sala de aula", fontes auto-hospedadas, CSP via meta,
  frame-buster e console silencioso verificado.
- 55 testes (motor, armazenamento, interface) e CI completo da baseline
  (audit, Gitleaks com trava, TruffleHog, Trivy, Semgrep, CodeQL, Socket,
  ZAP, Scorecard, actions.lock, zizmor, console A39, SBOM).

### Ressalva registrada

- Canary A49 pendente de plantio: geração tentada em 15/12/2026 pela rota
  web (canarytokens.org) e bloqueada pela política do ambiente (POST
  negado, HTTP 403), sem token emitido; nenhuma URL reutilizada ou
  acessada. Plantio em commit próprio quando a geração for possível.
