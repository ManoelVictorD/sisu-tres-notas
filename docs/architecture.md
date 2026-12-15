# Arquitetura — Sisu Três Notas

Site estático React 19 + TypeScript + Vite + Tailwind CSS 4, publicado no
GitHub Pages. Sem back-end, sem conta, sem chamada de rede em runtime.

## Camadas

- **Motor (`src/lib/engine.ts`)** — lógica pura e determinística:
  `mediaPonderada`, `avaliarCurso` (melhor edição por curso, vantagem,
  empate), `ganhoPorArea` (sensibilidade), `avaliarOpcao` +
  `montarEstrategia` (2 opções), `avaliarPlanoB` (Prouni/Fies),
  `gerarDesafio` (semente determinística, sem `Math.random`).
  Toda entrada é limitada (`limitarNota` 0–1000, `limitarPeso` 0–10).
- **Armazenamento (`src/lib/storage.ts`)** — `localStorage` com
  sanitização completa: JSON corrompido, nota adulterada, curso
  inexistente ou pontos absurdos voltam ao padrão sem quebrar.
- **Interface (`src/App.tsx`)** — 4 abas (Simulador, Desafio, Plano B,
  Regras e fontes). Identidade própria "quadro de sala de aula"
  (verde-quadro `#0e2a23`, giz `#f7f4e8`, marca-texto `#ffd23f`, coral,
  azul-giz; Fraunces + Space Grotesk via Fontsource, sem CDN).
- **Entrada (`src/main.tsx`)** — frame-buster silencioso (Pages não
  permite header de framing; CSP via `<meta>` sem diretiva só-de-header,
  para o console ficar totalmente silencioso — baseline A39).

## Decisões

- **Exemplo declarado, nunca dado oficial inventado:** cursos/pesos são
  exemplos editáveis; a referência da estratégia é definida pela pessoa.
  Testes travam essas declarações.
- **Sem service worker:** jogo de sessão curta; cache offline não agrega
  e adicionaria superfície (baseline A29).
- **Determinismo no desafio:** semente fixa gera o mesmo desafio — teste
  reproduzível e placar comparável.
