# SLO e recuperação — Sisu Três Notas

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Caixa-preta e caixa-branca: decisão de 31/12/2026 (ESP-10)

Não há serviço residente: 0 processos próprios, o jogo roda no
navegador de quem visita e a página é estática. Sem comportamento
de servidor para sondar de fora nem métrica interna de processo, o
monitoramento caixa-preta combinado ao caixa-branca não tem
superfície. Gatilho nomeado: se nascer servidor de contas ou de
ranking, entram sonda externa, métrica interna e regra de chamado
antes da estreia.

## Quando chamar uma pessoa (ESP-20, 2027-01-01)

Pessoa e chamada se a referencia de corte exibida estiver errada a ponto de mudar a escolha de curso ou o jogo nao abrir para quem visita, existe correcao imediata (ajustar a base de exemplo ou voltar a publicacao anterior) e o dano aparece na tela de quem simula. Captura divergente sem erro de numero e reclamacao de dificuldade viram registro para revisao.
