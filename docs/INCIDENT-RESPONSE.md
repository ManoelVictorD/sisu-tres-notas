# Resposta a incidentes — Sisu Três Notas

1. **Site fora do ar:** o workflow de uptime (horário) abre issue de alerta.
   Verificar o workflow Deploy Pages e o status do GitHub Pages; republicar
   com `workflow_dispatch` se necessário.
2. **Conteúdo adulterado ou suspeito:** comparar o HEAD publicado com o último
   commit conhecido; reverter via novo commit (nunca apagar histórico) e
   revisar acessos da conta. Atenção redobrada: conteúdo adulterado aqui
   ensinaria o contrário do que o jogo promete.
3. **Vulnerabilidade reportada:** seguir SECURITY.md (confirmação em até 7
   dias, correção priorizada, crédito ao relator se ele quiser).
4. **Dependência vulnerável:** Dependabot abre PR; revisar e mergear
   manualmente (nunca automático). CI de audit/trivy bloqueia HIGH/CRITICAL.
5. **Clone do jogo usado para golpe:** divulgar o endereço oficial
   (manoelvictord.github.io/sisu-tres-notas) e denunciar a cópia à plataforma
   onde ela estiver hospedada/anunciada.
