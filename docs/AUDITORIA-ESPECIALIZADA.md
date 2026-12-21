# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/sisu-tres-notas/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: padrão repetido de IA, sem erro grosseiro na primeira tela
Correção: camada de personalidade onda 3 com motivo do domínio
Regressão: tests/design-personalidade.*

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `4f9bbd0` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 07) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (notas do Sisu) na folha de contato 07; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 34 elementos interativos, foco de teclado em BUTTON:Desafio, overflow 0px, erros de console 0; tablet: HTTP 200, 34 elementos interativos, foco de teclado em BUTTON:Desafio, overflow 0px, erros de console 0; mobile: HTTP 200, 34 elementos interativos, foco de teclado em BUTTON:Desafio, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |

## Auditoria especializada 2026-12-21 — Frente H (AUD-04, CLS)

Base auditada: HEAD `7ba114d` (relido ao vivo antes do push). Interface
real servida nas Pages: build Vite (`dist`, workflow `pages.yml`);
medição local sobre o build de produção gerado da fonte. CLS
confirmado localmente (Chromium headless, 3 repetições por largura,
valores idênticos aos das Pages): desktop 1440 = 0,0018, tablet 768 =
0,0028, mobile 390 = 0,118. Causa: em 390px o título nasce em uma linha
na fonte de reserva e, quando a Fraunces carrega, "Três Notas" quebra
para a segunda linha empurrando todo o conteúdo. Correção na fonte
(`src/index.css`): altura das duas linhas do título reservada na faixa
de largura em que a quebra acontece (até 26rem); acima dela o título
cabe em uma linha e nada muda. Identidade do quadro de giz preservada.

Re-medição local depois da correção, sobre novo build (3 repetições):
CLS 0,0018 em 1440, 0,0028 em 768 e 0,0148 em 390 (restante é o selo
do título se acomodando dentro da altura reservada, sem empurrar o
conteúdo), overflow horizontal 0, console limpo, screenshots
1440/768/390 olhados sem sobreposição nem corte. Regressão nomeada:
describe `CLS: altura do título reservada no celular (AUD-04,
21/12/2026)` em `tests/estados-ui.test.tsx`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Identidade do quadro de giz preservada; título idêntico depois da fonte carregar. |
| AUD-02 Layout visual | PASSA | Screenshots 1440/768/390 olhados, overflow 0, sem sobreposição/corte. |
| AUD-03 UX/responsivo | PASSA | Simulador inalterado nos 3 tamanhos; conteúdo não salta mais no celular. |
| AUD-04 Acessibilidade/performance | PASSA | CLS 0,118 (mobile) antes; 0,0148 depois, dentro do teto de 0,1. |
| AUD-05 Front-end/console | PASSA | Console limpo na re-medição; build de produção gerado da fonte. |
| AUD-06 Back-end/segurança | PASSA | Sem mudança de dado, cálculo ou persistência; só CSS. |
| AUD-07 Full-stack/contratos | PASSA | Fluxo do jogo inalterado; regressão de estados verde. |
| AUD-08 Arsenal aplicado | PASSA | Reserva de altura para troca de fonte aplicada na fonte, com regressão nomeada. |
| AUD-09 Cético independente | PASSA | Re-medição do zero sobre build novo, 3 repetições, fonte do shift (título) conferida. |
