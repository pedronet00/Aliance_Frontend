import { montarAjuda } from './tipos';

export const ajudaPainel = (gestao: boolean, financeiro: boolean) => montarAjuda('Painel', 'Um resumo do que está acontecendo na igreja.', [
  { titulo: 'O que aparece aqui', itens: [
    <><strong>Membresia</strong>: quantas pessoas há em cada situação.{gestao && ' Clique em Membros, Congregados ou Visitantes para abrir a lista.'}</>,
    financeiro && <><strong>Financeiro do mês</strong>: o que entrou, comparado ao mês anterior.</>,
    <><strong>Próximos cultos</strong> e <strong>Aniversariantes da semana</strong>: clique em um item para abrir os detalhes.</>,
    <><strong>Escalas</strong>: rascunhos a publicar, confirmações que faltam e recusas para substituir.</>,
    <><strong>EBD</strong>: a presença, quando há aula registrada.</>,
  ] },
  { titulo: 'Congregações', itens: [
    <>Quem acessa mais de uma congregação pode escolher, no topo, de qual quer ver os números.</>,
  ] },
]);

export const ajudaMinhaConta = () => montarAjuda('Minha conta', 'Seus dados de acesso e a troca de senha.', [
  { titulo: 'Alterar a senha', itens: [
    <>Informe a senha atual e a nova duas vezes. A nova precisa de pelo menos 8 caracteres, com letra minúscula e número.</>,
    <>Depois da troca, os outros aparelhos em que você entrou vão pedir a senha de novo.</>,
  ] },
  { titulo: 'Mudar outros dados', itens: [
    <>Nome, e-mail e perfis são alterados pelo administrador da igreja.</>,
  ] },
]);

export const ajudaIgrejas = () => montarAjuda('Igrejas', 'As igrejas atendidas pelo Aliance.', [
  { titulo: 'Cadastrar', itens: [
    <><strong>Nova igreja</strong> cria a igreja, a congregação sede e o primeiro administrador.</>,
    <>Sem senha inicial, o administrador recebe um convite por e-mail para criar a própria.</>,
    <><strong>Senha não criada</strong> indica que ninguém da igreja ativou o acesso ainda.</>,
  ] },
  { titulo: 'Acompanhar', itens: [
    <><strong>Entrar na igreja</strong> abre o sistema com os dados dela. O que você alterar ali vale de verdade.</>,
    <><strong>Desativar</strong> impede os usuários da igreja de entrar até ela ser reativada. Nenhum dado é apagado.</>,
  ] },
]);
