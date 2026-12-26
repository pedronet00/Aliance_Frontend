import { montarAjuda } from './tipos';

export const ajudaUsuarios = () => montarAjuda('Usuários', 'Quem entra no sistema e o que cada pessoa pode fazer.', [
  { titulo: 'Convidar alguém', itens: [
    <><strong>Convidar usuário</strong> envia um e-mail para a pessoa criar a própria senha. O convite vale por 72 horas.</>,
    <>Se o convite venceu ou não chegou, use <strong>Reenviar convite</strong> no menu da linha.</>,
    <>Também dá para definir a senha na hora, sem enviar o convite.</>,
  ] },
  { titulo: 'Escolher os perfis', itens: [
    <><strong>Administrador</strong>: tudo da igreja, inclusive usuários e financeiro.</>,
    <><strong>Secretaria</strong>: membros, cultos, ministérios, escalas, EBD e comunicados. Não vê o financeiro.</>,
    <><strong>Tesouraria</strong>: contribuições, recibos e relatórios financeiros.</>,
    <><strong>Líder de ministério</strong>: escalas e repertório dos ministérios que lidera.</>,
    <>Uma pessoa pode ter mais de um perfil.</>,
  ] },
  { titulo: 'Acesso e vínculo', itens: [
    <><strong>Acesso a</strong> limita a pessoa aos dados de uma congregação.</>,
    <><strong>Cadastro de membro</strong> liga o usuário à ficha dele. É necessário para líderes e libera Minhas escalas e a chamada das classes em que ensina.</>,
    <><strong>Desativar</strong> impede a entrada, mas não muda o cadastro de membro.</>,
  ] },
]);

export const ajudaCongregacoes = () => montarAjuda('Congregações', 'A sede e as congregações, com contato e dirigente.', [
  { titulo: 'Manter', itens: [
    <><strong>Editar</strong> muda nome, dirigente, contato e endereço. O dirigente precisa ser um membro ativo.</>,
    <>Clique no número de <strong>cadastros ativos</strong> para ver as pessoas da congregação.</>,
  ] },
  { titulo: 'Criar e desativar', itens: [
    <>Só quem tem acesso a toda a igreja pode criar ou desativar congregações.</>,
    <>Antes de desativar, transfira as pessoas ativas para outra congregação. A sede não pode ser desativada.</>,
  ] },
]);

export const ajudaDadosIgreja = () => montarAjuda('Dados da igreja', 'As informações que aparecem no sistema, nos recibos e nos e-mails.', [
  { titulo: 'Onde cada dado aparece', itens: [
    <><strong>Nome curto</strong>: no topo do sistema e nos e-mails.</>,
    <><strong>E-mail de contato</strong>: no rodapé dos e-mails enviados.</>,
    <><strong>Logo</strong>: no topo dos e-mails. Cole o endereço público de uma imagem que combine com fundo escuro. Sem logo, aparece o nome.</>,
  ] },
  { titulo: 'Salvar', itens: [
    <>As mudanças só valem depois de clicar em <strong>Salvar</strong>.</>,
  ] },
]);

export const ajudaComunicado = () => montarAjuda('Enviar comunicado', 'Um e-mail da igreja para todos ou para um grupo.', [
  { titulo: 'Escrever e escolher o público', itens: [
    <>Escreva o assunto e a mensagem. É só texto: deixe uma linha em branco para separar parágrafos.</>,
    <>Em <strong>Para quem</strong>, escolha uma congregação, um ministério, uma classe da EBD ou, se tiver acesso, toda a igreja.</>,
    <>Membros sempre recebem. Marque se congregados e visitantes também devem receber.</>,
    <>A tela mostra quantas pessoas vão receber e quantas não têm e-mail no cadastro.</>,
  ] },
  { titulo: 'Conferir e enviar', itens: [
    <><strong>Ver prévia</strong> mostra como o e-mail vai chegar. Nada é enviado nessa etapa.</>,
    <><strong>Enviar agora</strong> dispara os e-mails. Depois disso, não dá para cancelar.</>,
    <>Se algo falhar, o administrador vê o motivo em <strong>E-mails enviados</strong>. Confira lá antes de enviar de novo.</>,
  ] },
]);

export const ajudaEmails = () => montarAjuda('E-mails enviados', 'O registro de tudo o que o sistema mandou pela igreja.', [
  { titulo: 'Consultar', itens: [
    <>Busque pelo destinatário ou assunto e filtre por tipo, situação e data.</>,
    <>Para achar problemas, filtre a situação por <strong>Com falha</strong>. O motivo aparece abaixo do assunto.</>,
  ] },
  { titulo: 'Alguém diz que não recebeu?', itens: [
    <><strong>Enviado</strong> quer dizer que o serviço de e-mail aceitou a mensagem, não que ela chegou.</>,
    <>Confira se o e-mail do cadastro está certo e peça para a pessoa olhar o spam.</>,
  ] },
]);
