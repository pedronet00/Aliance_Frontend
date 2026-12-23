# Pendências do back-end

**Situação em 23/12/2026:** os itens 1 a 24 foram atendidos na API (ver `docs/respostas-pendencias-frontend.md` no repositório do back-end) e o front já usa os novos contratos. O texto deles fica abaixo como histórico e descreve o comportamento antigo. **Nada em aberto.**

# Histórico (atendidos)

## 1. Datas de auditoria em UTC sem indicador de fuso

- **Endpoints**: todos os que devolvem campos de auditoria (`dataCriacao`, `enviadoEm`, `estornadaEm`, `registradoEm`, `ultimoAcesso`, `respondidoEm`, `notificadoEm`, `publicadaEm`). Ex.: `GET /api/v1/igrejas` → `"dataCriacao": "2026-12-22T23:22:45.139356"`.
- **O que falta**: o sufixo `Z` (ou o offset `+00:00`). Sem ele, o valor é ambíguo e, lido direto pelo navegador, vira horário local (3 horas de diferença).
- **Por quê**: o contrato diz que esses campos são UTC; o JSON deveria dizer isso. Hoje o front assume UTC quando não há fuso (`lerDataUtc` em `src/utils/formatters.ts`), o que quebra se algum desses campos passar a vir em horário local.
- **Sugestão**: gravar/ler com `DateTimeKind.Utc` (ou um conversor JSON que acrescente `Z`).

## 2. Erros de validação do model binding em inglês e com texto técnico

- **Endpoints**: qualquer POST/PUT/PATCH com JSON inválido. Ex.: `POST /api/v1/membros` com `"sexo": "X"` devolve `"The JSON value could not be converted to Aliance.Application.Membresia.CriarMembroRequest. Path: $.sexo ..."` e `"The request field is required."` com `target: "request"`.
- **O que falta**: mensagens em português e sem nomes de tipos internos (ex.: "Valor inválido para o campo sexo.").
- **Por quê**: o front mostra a mensagem da API junto ao campo (`target`). O front valida antes de enviar para evitar esses casos, mas, se escaparem, o usuário vê texto em inglês.
- **Sugestão**: no `InvalidModelStateResponseFactory` (Program.cs), trocar mensagens de conversão JSON por uma mensagem genérica em português e não devolver o erro do parâmetro raiz (`request`).

## 3. Escalas de um membro específico

- **Endpoint**: `GET /api/v1/escalas` (filtros `de`, `ate`, `ministerioId`, `cultoId`, `status`) e `GET /api/v1/escalas/minhas`.
- **O que falta**: filtro `membroId` em `/escalas` (ou `GET /api/v1/membros/{id}/escalas`) devolvendo as escalas em que a pessoa está, com função e confirmação.
- **Por quê**: a aba "Ministérios/Escalas" da ficha do membro deveria mostrar as próximas escalas da pessoa. Hoje só o próprio usuário vê as dele (`/minhas`). A ficha mostra ministérios, funções e liderança (que vêm em `MembroResponse`) e explica onde ver as escalas.

## 4. Escalas: reenviar o aviso e saber quem não foi avisado

- **Endpoints**: `POST /api/v1/escalas/{id}/publicar` e `POST /api/v1/escalas/{id}/itens` (escala já publicada).
- **O que falta**: (a) um jeito de reenviar o e-mail para uma pessoa ou para quem não recebeu; (b) não preencher `notificadoEm` quando a pessoa não tem e-mail ou quando o envio falha; (c) o resultado do envio ao incluir alguém numa escala publicada (a resposta é só a escala).
- **Por quê**: `NotificarAsync` chama `MarcarNotificado()` antes de enviar, para todos. Se o envio falha, publicar de novo não reenvia, e a tela não consegue mostrar quem ficou sem aviso. Hoje o front mostra `semEmail` e `falhasEnvio` só na hora da publicação, sem dizer de quem foi a falha, e marca "sem e-mail" cruzando com os integrantes do ministério.
- **Sugestão**: marcar como notificado só os envios com sucesso, devolver os nomes das falhas e criar `POST /escalas/{id}/reenviar`.

## 5. Escala de culto cancelado

- **Endpoints**: `GET /api/v1/escalas`, `GET /api/v1/escalas/{id}`, `GET /api/v1/escalas/minhas` e `POST /api/v1/escalas/{id}/publicar`.
- **O que falta**: o status do culto nas respostas (ex.: `cultoStatus`) e recusar a publicação quando o culto está cancelado.
- **Por quê**: criar e editar já bloqueiam culto cancelado, mas publicar não, e a equipe receberia e-mail de um culto que não vai acontecer. Na tela da escala, o front consulta o culto e bloqueia; na lista e em "Minhas escalas" não há como saber.

## 6. Avisar a equipe quando a escala muda

- **Endpoints**: `PUT /api/v1/escalas/{id}`, `DELETE /api/v1/escalas/{id}`, `DELETE /api/v1/escalas/{id}/itens/{itemId}`.
- **O que falta**: aviso por e-mail quando uma escala publicada muda de data ou culto, é excluída, ou quando alguém é tirado dela. Na mudança de data, as confirmações antigas também continuam valendo.
- **Por quê**: a pessoa confirmou para uma data e pode aparecer no dia errado. O front avisa quem está editando para combinar por fora.

## 7. Escala de outra congregação pode ser aberta pelo id

- **Endpoint**: `GET /api/v1/escalas/{id}`.
- **O que falta**: validar a congregação do usuário, como faz `GET /ministerios/{id}` (`ValidarCongregacao`).
- **Por quê**: um usuário restrito a uma congregação não vê a escala na lista, mas o detalhe (nomes e motivos de recusa) abre se ele tiver o id. Verificado na leitura de `EscalaService.ObterAsync`, não testado.

## 8. Ministério da igreja toda editado por usuário de uma congregação

- **Endpoint**: `PUT /api/v1/ministerios/{id}`.
- **O que falta**: recusar a edição (ou manter `congregacaoId` nulo) quando o usuário é restrito a uma congregação e o ministério atende a igreja toda.
- **Por quê**: `CongregacaoEscopo(null)` devolve a congregação do usuário, então salvar qualquer campo transforma o ministério em exclusivo dela. O front esconde o botão "Editar" nesse caso. Verificado na leitura do código, não testado.

## 9. Cifra perde os espaços do começo

- **Endpoints**: `POST /api/v1/musicas` e `PUT /api/v1/musicas/{id}`.
- **O que falta**: não aplicar `Trim()` no começo de `cifra` (só no fim). Testado: `"      F#m      D\n..."` volta como `"F#m      D\n..."`.
- **Por quê**: os espaços colocam o acorde sobre a sílaba certa; sem eles, a primeira linha de acordes fica deslocada.

## 10. Música desativada trava o repertório em que já está

- **Endpoint**: `PUT /api/v1/cultos/{id}/repertorio`.
- **O que falta**: aceitar músicas inativas que já estavam no repertório daquele culto, ou devolver `ativa` em `MusicaDoCultoResponse`.
- **Por quê**: testado: depois de desativar uma música, qualquer mudança no repertório que a contém é recusada. O front mostra a mensagem da API, mas não consegue sinalizar antes qual música está inativa.

## 11. Alertas de música repetida

- **Endpoints**: `GET` e `PUT /api/v1/cultos/{id}/repertorio`.
- **O que falta**: (a) o `GET` devolver os alertas (hoje vem sempre vazio, então eles somem ao recarregar a página); (b) o texto distinguir "foi tocada" de "está programada" quando o culto anterior ainda não aconteceu.

## 12. Lista de tags das músicas

- **Endpoint**: não existe (ex.: `GET /api/v1/musicas/tags`).
- **O que falta**: as tags em uso na igreja, para um seletor. Hoje o filtro é digitado, ou escolhido ao clicar numa tag da lista.

## 13. Links das músicas aceitam qualquer esquema

- **Endpoints**: `POST` e `PUT /api/v1/musicas`.
- **O que falta**: `Guard.Url` exigir `http` ou `https`. Hoje aceita qualquer URL absoluta, inclusive `javascript:`, apesar de a mensagem dizer "(http/https)". O front valida ao salvar e só cria link para http/https. Verificado na leitura do código, não testado.

## 14. EBD: chamada anterior à matrícula não conta na frequência

- **Endpoint**: `GET /api/v1/ebd/relatorios/frequencia` (e `POST /api/v1/ebd/classes/{id}/alunos`).
- **O que falta**: permitir informar a data da matrícula, ou contar também as aulas em que o aluno tem presença registrada. `DataMatricula` também deveria usar a data de Brasília: hoje usa UTC, e uma matrícula depois das 21h fica com a data do dia seguinte (isto visto só na leitura do código).
- **Por quê**: testado: aluno matriculado hoje e marcado presente no domingo passado aparece com 0 aulas. Quem cadastra as classes e depois lança as chamadas antigas vê o relatório vazio.

## 15. EBD: números antigos usam a matrícula de hoje

- **Endpoints**: `GET /api/v1/ebd/relatorios/domingo` e `GET /api/v1/ebd/aulas/{id}`.
- **O que falta**: calcular matriculados, ausentes e percentual pelas matrículas ativas na data da aula.
- **Por quê**: testado: depois de tirar um aluno da classe, o domingo anterior passou a mostrar 1 matriculado e 2 presentes. O percentual pode passar de 100%, e o relatório de um domingo muda a cada matrícula ou saída.

## 16. EBD: não dá para excluir período, lição ou chamada

- **Endpoints**: não existem (`DELETE` de `/ebd/periodos/{id}`, `/ebd/periodos/{id}/licoes/{licaoId}` e `/ebd/aulas/{id}`).
- **O que falta**: excluir o que foi cadastrado por engano, ao menos quando não há aula ligada.
- **Por quê**: uma chamada salva na data errada fica para sempre nos relatórios; só dá para editá-la.

## 17. EBD: congregação no relatório do domingo

- **Endpoint**: `GET /api/v1/ebd/relatorios/domingo`.
- **O que falta**: a congregação em `ClasseNoDomingoResponse`.
- **Por quê**: congregações diferentes podem ter classes de mesmo nome. O front busca a lista de classes à parte para diferenciá-las.

## 18. Usuário restrito a uma congregação consegue ampliar o próprio acesso (segurança)

- **Endpoints**: `POST /api/v1/usuarios`, `PUT /api/v1/usuarios/{id}` e `PATCH /api/v1/usuarios/{id}/status`.
- **O que falta**: quando quem chama tem `CongregacaoId`, recusar `congregacaoId` nulo e recusar alterar usuários de outra congregação ou da igreja toda.
- **Por quê**: `ValidarCongregacao(null)` não barra nada. Um administrador restrito pode tirar a restrição de si mesmo, ou criar outro administrador sem restrição. O front não oferece isso, mas quem barra tem que ser a API. Visto na leitura do código, não testado.

## 19. Convite que falha não é informado ao criar o usuário

- **Endpoint**: `POST /api/v1/usuarios`.
- **O que falta**: `conviteEnviado` na resposta, como já existe em `POST /igrejas`.
- **Por quê**: testado: o usuário é criado mesmo quando o e-mail não sai, e a resposta é igual. O front consulta o log de e-mails logo depois para avisar.

## 20. Contar destinatários antes de enviar o comunicado

- **Endpoint**: não existe (ex.: `POST /api/v1/comunicados/previa`).
- **O que falta**: devolver, sem enviar, quantos vão receber e quantos estão sem e-mail.
- **Por quê**: o front conta os cadastros para igreja e congregação, mas não sabe quem tem e-mail; para ministério e classe, só mostra o máximo possível.

## 21. Quem divide o mesmo e-mail some do resultado do comunicado

- **Endpoint**: `POST /api/v1/comunicados`.
- **O que falta**: informar quantos destinatários foram agrupados por e-mail repetido.
- **Por quê**: famílias costumam usar um e-mail só. Aí `enviados + falhas + semEmail` dá menos que `destinatarios`; o front calcula a diferença. Além disso, a mensagem sai só com o nome de uma das pessoas.

## 22. Administrador restrito cria congregação e recebe erro

- **Endpoints**: `POST /api/v1/congregacoes` e `PATCH /api/v1/congregacoes/{id}/status`.
- **O que falta**: validar o acesso antes de gravar. Hoje, para quem é restrito a uma congregação, a nova é criada e só depois a consulta responde 403; e a troca de status não valida a congregação.
- **Por quê**: a pessoa vê erro, tenta de novo e recebe "já existe". O front esconde as duas ações para esse usuário. Visto na leitura do código, não testado.

## 23. Trocar a senha encerra também a sessão atual

- **Endpoint**: `PUT /api/v1/auth/me/senha`.
- **O que falta**: devolver novos tokens, ou manter a sessão que fez a troca.
- **Por quê**: todos os refresh tokens são revogados, e a pessoa seria desconectada mais tarde sem entender. O front contorna fazendo um novo login com a senha nova.

## 24. Cancelar um culto não avisa quem está escalado

- **Endpoint**: `POST /api/v1/cultos/{id}/cancelar`.
- **O que falta**: enviar e-mail à equipe das escalas publicadas daquele culto, como já acontece ao mudar o horário ou excluir a escala.
- **Por quê**: quem confirmou só descobre se abrir "Minhas escalas". O front avisa na tela da escala que é preciso falar com a equipe, ou excluir a escala para o sistema avisar. Visto na leitura de `CultoService`.
