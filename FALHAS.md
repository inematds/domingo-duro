# Falhas

| data | o que quebrou | menor correção | prompt \| infra |
|---|---|---|---|
| 29/12/2026 | sexto item no menu do guia derrubou o seletor de idioma para a segunda linha em 1366 px | menu fica com 5 itens; a seção nova abre por `#empreender` | prompt |
| 28/12/2026 | recado de semana já encerrada dizia “Mande agora” | `terminou` no motor: avisa para não mandar | prompt |
| 28/12/2026 | README e playbook em inglês e espanhol levavam ao pedido e ao exemplo em português | pedido e exemplo por idioma | prompt |
| 28/12/2026 | quem faltou ficava sem tarefa e travava as mensagens dos outros | campo `fora` na equipe, ligado ao passar a tarefa | prompt |
| 28/12/2026 | a sugestão passava tarefa de segunda para quem só começa na terça | `faltou` olha o dia em que a pessoa começa, e o plano cobra isso | prompt |
| 28/12/2026 | uma tarefa sem ninguém para assumir travava as mensagens de todos | botão “Deixar para outra semana” (`adiada`) | prompt |
| 28/12/2026 | apagar uma tarefa mudava a decisão de outra no fechamento | apagar zera as decisões | prompt |
| 28/12/2026 | digitar o nome redesenhava a tela e o campo seguinte perdia o texto | atualizar só as opções de “Quem” | prompt |
