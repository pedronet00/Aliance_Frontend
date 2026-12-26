import { montarAjuda } from './tipos';

export const ajudaClasses = (gestao: boolean) => montarAjuda('Classes da EBD', 'As turmas da Escola Bíblica, com professores, alunos e chamada.', [
  { titulo: 'Usar a lista', itens: [
    <>Clique em uma classe para ver os alunos e as chamadas recentes.</>,
    <><strong>Chamada</strong> aparece nas classes em que você pode registrar a presença: a secretaria, em todas; o professor, só nas dele.</>,
    <><strong>Mostrar desativadas</strong> inclui as classes que não estão mais em uso.</>,
  ] },
  gestao && { titulo: 'Criar uma classe', itens: [
    <>Clique em <strong>Nova classe</strong> e informe o nome e a congregação. A congregação não muda depois.</>,
    <>A faixa de idade é opcional e ajuda a filtrar quem matricular.</>,
    <>Em seguida, defina os professores e matricule os alunos.</>,
  ] },
]);

export const ajudaClasse = (gestao: boolean) => montarAjuda('Página da classe', 'Alunos, professores e chamadas da turma.', [
  { titulo: 'Chamada', itens: [
    <><strong>Fazer chamada</strong> aparece para a secretaria e para os professores da classe.</>,
    <>Em <strong>Chamadas dos últimos 3 meses</strong>, clique em uma data para abrir aquela chamada.</>,
  ] },
  gestao && { titulo: 'Alunos e professores', itens: [
    <><strong>Matricular</strong> permite marcar várias pessoas de uma vez. Só aparecem cadastros ativos da congregação da classe.</>,
    <>A data em <strong>Matriculados desde</strong> define a partir de quando as aulas contam na frequência.</>,
    <>Em <strong>Professores</strong>, clique em <strong>Definir</strong>. Para registrar a chamada, o professor precisa de um usuário ligado ao cadastro de membro.</>,
    <>Ao tirar um aluno, as presenças já registradas são mantidas.</>,
  ] },
]);

export const ajudaChamada = () => montarAjuda('Chamada', 'Registre quem veio à aula, os visitantes e a oferta.', [
  { titulo: 'Fazer a chamada', itens: [
    <>Confira a <strong>data da aula</strong>. A tela abre no último domingo, e dá para escolher outro dia que já passou.</>,
    <>Toque no nome para marcar <strong>presente</strong>. Toque de novo para desmarcar.</>,
    <><strong>Todos presentes</strong> marca a turma inteira; depois é só desmarcar quem faltou.</>,
    <>Marcar <strong>Bíblia</strong> ou <strong>Revista</strong> já conta a pessoa como presente.</>,
  ] },
  { titulo: 'Completar e salvar', itens: [
    <>Informe visitantes, oferta, lição e quem ensinou. A lição do dia já vem sugerida, se estiver cadastrada com a data.</>,
    <>Clique em <strong>Salvar chamada</strong> no fim. Se a página recarregar antes disso, suas marcações são recuperadas.</>,
  ] },
  { titulo: 'Corrigir', itens: [
    <>Escolha a data, ajuste e salve de novo.</>,
    <>Só a secretaria e a administração podem excluir uma chamada, e isso não pode ser desfeito.</>,
    <>Quem não é professor da classe nem da secretaria só consulta.</>,
  ] },
]);

export const ajudaPeriodos = (gestao: boolean) => montarAjuda('Lições da EBD', 'Os trimestres da Escola Bíblica e as lições de cada um.', [
  { titulo: 'Consultar', itens: [
    <>Clique em um período para abrir ou fechar a lista de lições. O selo <strong>Atual</strong> marca o que está em andamento.</>,
  ] },
  gestao && { titulo: 'Cadastrar', itens: [
    <><strong>Novo período</strong> já sugere o trimestre e as datas. Tema e revista são opcionais.</>,
    <>Dentro do período, use <strong>Incluir lição</strong>. <strong>Salvar e incluir outra</strong> agiliza o cadastro: o número e a data seguintes já vêm preenchidos.</>,
    <>Com a <strong>data</strong> preenchida, a chamada daquele dia já sugere a lição.</>,
  ] },
  gestao && { titulo: 'Excluir', itens: [
    <>Excluir um período também exclui as lições dele. Se alguma já foi usada em uma chamada, o sistema não deixa.</>,
  ] },
]);

export const ajudaRelatoriosEbd = () => montarAjuda('Relatórios da EBD', 'O resultado de cada domingo e a frequência dos alunos.', [
  { titulo: 'Domingo', itens: [
    <>Mostra presença, visitantes, Bíblias, revistas e oferta por classe. Use as setas para mudar de semana.</>,
    <><strong>Sem chamada</strong> indica as classes que ainda não registraram. Elas não entram no percentual de presença.</>,
    <>Clique em uma classe para abrir a chamada daquele dia.</>,
  ] },
  { titulo: 'Frequência', itens: [
    <>Escolha a classe e o período para ver a presença de cada aluno.</>,
    <>Quem tem 3 ou mais faltas seguidas aparece em destaque: vale uma ligação ou visita.</>,
    <>Contam as aulas desde a matrícula e as anteriores em que o aluno está na chamada.</>,
  ] },
]);
