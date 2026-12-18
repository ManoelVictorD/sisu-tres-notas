# ADR 0001 — Registro de decisões de arquitetura

Status: aceito (2026-12-18, elevação ESP-02).

## Contexto
Sisu Três Notas — jogo/simulador em pt-BR do Sisu 2027: compare Enem 2024, 2025 e 2026 por curso e pesos, descubra qual edição rende a maior média ponderada em cada opção, monte a estratégia das 2 opções e o plano B Prouni/Fies. Cursos e pesos de exemplo editáveis, sem nota de corte inventada. 100% local, sem conta. evolui com auditorias recorrentes de especialistas
(ESP-01–21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).

## Consequência
Histórico auditável; revisão de arquitetura compara código × ADR.
