# Teste adversário — Sisu Três Notas (15/12/2026)

Método security-audit: cada achado candidato foi tentado desprovar no
código real antes de virar correção ou registro.

## Vetores tentados

- **Nota/peso fora da faixa, NaN, texto** nos campos e no
  `localStorage` adulterado → limitado/saneado (`limitarNota`,
  `limitarPeso`, `sanitizarEstado`); testes cobrem 99999, NaN, JSON
  quebrado, curso inexistente e pontos absurdos. **Bloqueado.**
- **Divisão por zero** com todos os pesos zerados → média 0, sem crash.
  **Bloqueado.**
- **XSS via entrada:** nenhum `dangerouslySetInnerHTML`; React escapa por
  padrão; CSP `default-src 'self'`. **Sem superfície.**
- **Framing/clickjacking:** frame-buster em `main.tsx`; CSP sem diretiva
  só-de-header na meta (console silencioso). **Mitigado** (Pages não
  permite header).
- **Desinformação (risco principal):** exemplo confundido com regra
  oficial ou corte inventado → declarações na tela/README e testes que
  exigem "exemplo" no nome do curso e "não é nota de corte oficial" na
  interface. **Mitigado.**
- **Segredo no repo:** nenhum segredo existe; Gitleaks (com trava A51) +
  TruffleHog + secret scanning com push protection. **Sem achado.**
- **Canary A49:** geração tentada pela rota web em 15/12/2026 e bloqueada
  pela política do ambiente (POST negado, HTTP 403), sem token emitido;
  nenhuma URL reutilizada ou acessada. Ressalva registrada no README e no
  THREAT-MODEL — plantio pendente em commit próprio.

## Resultado

Nenhum vetor confirmado aberto. Ressalva única: canário A49 pendente de
plantio (acima).
