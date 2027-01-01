# Especialistas por disciplina — sisu-tres-notas (A110/F93)

Vereditos amarrados ao HEAD base `928fa57cc3d7cb0d53504e6abea8ab46026793df` e ao commit que contém
este arquivo (correção do fechamento total de 17/12/2026, um dono por
repo, HEAD relido antes do push, CI e reauditoria até aprovar).
Especialista aqui é repertório de elite da disciplina aplicado com
método e critério verificável — veredito sem referência/método/
evidência seria NÃO PASSA do próprio departamento.

Domínio: simulador/jogo do Sisu 2027 com três edições do Enem, estratégia das 2 opções e plano B
Identidade: quadro de sala de aula: verde-quadro, giz, marca-texto amarelo
Evidência bruta: axe critical aria-required-parent (tab sem tablist) corrigido; camada onda 3 azul removida após screenshot olhado; tabela mobile sem corte.

| ID | Departamento | Veredito | Referência (arsenal/skill da disciplina) | Método/critério verificável | Evidência |
|---|---|---|---|---|---|
| ESP-01 | Produto/requisitos | **PASSA** | arsenal: dor real de mercado + critérios de aceite (conhecimento-engenharia §1) | Jobs-to-be-done + aceite verificável por fluxo | fluxo principal exercitado no QA visual e na suíte |
| ESP-02 | Arquitetura de software | **PASSA** | arsenal §2 (produtos reais, fronteiras) + ADRs em docs/architecture.md | fronteiras módulo/domínio, sem monolito >800 linhas | arquivos de código abaixo do teto; docs/architecture.md |
| ESP-03 | UX/UI/design system | **PASSA** | arsenal §3/§6: shadcn/ui, awesome-design-systems, @chase.h.ai anti-genérico | tokens próprios + hierarquia + screenshot olhado 1440/768/390 | qa-visual no CI + baseline versionada + veredito visual no relatório do grupo |
| ESP-04 | Front-end | **PASSA** | arsenal: tailwindcss, Radix/Base UI (primitivas acessíveis) | console-zero (console+pageerror+requestfailed) e estados reais | scripts/qa-visual.mjs reprovando qualquer mensagem |
| ESP-05 | Back-end/API | N/A | OWASP CheatSheetSeries + contratos/idempotência (conhecimento §1) | validação no servidor, erro tratado, sem segredo no cliente | N/A por superfície inexistente: sem API/serviço próprio — processamento 100% local no navegador/CLI |
| ESP-06 | Dados/BI | N/A | arsenal §visualização de dados + conhecimento §6 Decision Intelligence | frescor, qualidade e proveniência do dado exibido | N/A por superfície inexistente: sem dashboard de dados/BI — conteúdo do domínio, sem série analítica |
| ESP-07 | Mobile | **PASSA** | HIG/Material (awesome-design-systems) + touch targets ≥44px | viewport 390 sem overflow/corte, toque real | screenshot mobile do qa-visual |
| ESP-08 | Desktop | N/A | arsenal §desktop apps (empacotamento/atualização) | superfície desktop empacotada | N/A por superfície inexistente: sem aplicativo desktop empacotado — superfície é web/CLI |
| ESP-09 | IoT/embarcado | N/A | HIL/OTA/memória (matriz de testes) | firmware/hardware presente | N/A por superfície inexistente: sem firmware/hardware — nenhuma superfície IoT/embarcada |
| ESP-10 | Cloud/DevOps/SRE | **PASSA** | arsenal §DevOps: CI/CD, custo zero, IaC policy | CI verde no HEAD, actions pinadas por SHA + actions.lock | workflows do repo + lockfile de actions |
| ESP-11 | Segurança ofensiva | **PASSA** | PayloadsAllTheThings + SecLists + abuse cases | adversarial/fuzz executados, achado vira teste | suíte adversarial/fuzz no CI |
| ESP-12 | Segurança defensiva/AppSec | **PASSA** | OWASP CheatSheetSeries, awesome-security, canário A49 | SAST/DAST/SCA/secret-scan sem alerta aberto não-Scorecard | workflows de segurança + code scanning |
| ESP-13 | Privacidade/LGPD/governança IA | **PASSA** | conhecimento §7 LGPD + minimização | dado pessoal mínimo, local quando possível, sem envio oculto | CSP restritiva + textos de privacidade da UI |
| ESP-14 | QA/testes todas camadas | PASSA | matriz-camadas-testes (51 linhas) + A109 antecipatórios | coverage com threshold, mutação com break, ≥2 técnicas antecipatórias | suíte + testes/antecipatórios do repo. resolução ESP-14 2026-12-21: 1 linhas GAP da MATRIZ-TESTES fechadas (1 teste novo no CI, 0 evidência existente citada, 0 N/A por superfície); matriz sem GAP. |
| ESP-15 | Performance | **PASSA** | budget medido (ratchet A86): bytes/load ou p95 | teto registrado, estouro reprova | performance-budget no CI |
| ESP-16 | Acessibilidade | **PASSA** | a11yproject + WCAG 2.1 AA + axe-core | axe critical/serious = 0 nos 3 viewports, foco visível | qa-visual (axe real no navegador) |
| ESP-17 | Código limpo/higiene | **PASSA** | A107: lint/format/type reais, TODO com dono/data | lint+type reprovando no CI, sem TODO órfão/monolito | jobs de lint/typecheck do CI |
| ESP-18 | Documentação/DX | **PASSA** | README executável + DESIGN.md + MATRIZ-TESTES | onboarding reproduzível, decisões registradas | docs/ do repo |
| ESP-19 | Release/supply chain | **PASSA** | SBOM, pinning, proveniência, rollback (conhecimento §3) | lockfile íntegro, dependências pinadas/auditadas | sbom + dependency-review + lockfile no CI |
| ESP-20 | Observabilidade/incidente | **PASSA** | runbook + uptime + console-zero (conhecimento §observabilidade) | falha visível, nunca silenciosa; INCIDENT-RESPONSE quando aplicável | uptime/console-check no CI |
| ESP-21 | Dados/ML/IA | N/A | eval/drift/prompt injection (conhecimento §2) | superfície ML/IA presente e avaliada | N/A por superfície inexistente: sem modelo ML/IA — regras determinísticas auditáveis |

Cadeia referência → decisão → evidência (resumo): referências do
arsenal/conhecimento citadas por departamento acima → decisões de
preservar funcionalidade/identidade e corrigir só o reprovado →
evidências executáveis no CI (qa-visual, suíte, lint/type, segurança)
e screenshots olhados registrados no relatório do grupo 7.

## Três edições, sete práticas: 31/12/2026

Base `a2795b8ebd8819d771d15a515bbefc8cd1b77a8d`. O jogo que compara Enem 2024, 2025 e 2026 por curso
foi conferido sem sair do navegador:

- Desktop (ESP-08) fica N/A: Electron e BrowserWindow não estão no
  projeto, a tela é página web.
- IoT/embarcado (ESP-09) fica N/A: aparelho nenhum, firmware
  nenhum, canal de dispositivo nenhum.
- Cloud/DevOps/SRE (ESP-10) fica N/A: processo próprio servindo
  pedido é zero, e a decisão com gatilho mora em docs/SLO.md.
- Segurança ofensiva (ESP-11) fica N/A: sem conta, sem cadastro,
  sem recuperação, nada responde sobre pessoa.
- Defensiva/AppSec (ESP-12) passa: padrão TypeScript do jogo em
  docs/CODIFICACAO-SEGURA.md conforme PW.5.1, cobrado por ESLint,
  tsc e format-check.
- Privacidade/LGPD (ESP-13) fica N/A: a nota digitada não sai do
  aparelho de quem joga, operador nenhum trata esse dado.
- QA (ESP-14) passa: MC/DC do plano B integral, média, redação,
  escola e renda retirando a bolsa um de cada vez.

## ESP-15 a ESP-21 (2027-01-01)

| Pratica | Veredito | Evidencia nesta passada |
|---|---|---|
| ESP-15 imagem responsiva | N/A | Jogo sem imagem de conteudo na pagina; quadro e cartas sao desenho e texto, PNG somente em baseline visual. Busca executada sem superficie para srcset. |
| ESP-16 titulo da pagina | PASSA | Aplicado: o titulo acompanha a aba aberta (simulador, desafio, plano B, regras e fontes), sem nota, curso escolhido ou placar no titulo. |
| ESP-17 excecao nao ignorada | PASSA | Goto inicial da QA visual registra aviso nomeado antes de devolver nulo e o check-links declara o arquivo ilegivel pulado. |
| ESP-18 ambiente documentado | PASSA | .env.example novo com ferramentas, ESP14_ROOT, fuzz, pasta de capturas e BASE_URL, sem valor real; protecao de .env ja existia. |
| ESP-19 dependency review | PASSA | Revisao de dependencias so no pull_request, severidade alta reprova, SHA completo conferido. |
| ESP-20 alerta acionavel | PASSA | Criterio de chamado ligado a referencia errada no docs/SLO.md. |
| ESP-21 esquema de modelo | N/A | Simulacao e desafio por regra deterministica sobre notas de exemplo; busca sem treino, inferencia ou biblioteca de modelo. |
