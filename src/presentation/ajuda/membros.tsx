import { montarAjuda } from './tipos';

export const ajudaMembros = (gestao: boolean) => montarAjuda('Membros', 'O cadastro de membros, congregados e visitantes da igreja.', [
  { titulo: 'Encontrar uma pessoa', itens: [
    <><strong>Buscar</strong> procura pelo nome ou CPF.</>,
    <>Combine os filtros para montar listas. Ex.: membros ativos de uma congregação.</>,
    <><strong>Situação</strong> é a relação com a igreja: membro, congregado ou visitante. <strong>Status</strong> diz se a pessoa está ativa, inativa, transferida etc.</>,
    <>Clique em uma linha para abrir a ficha completa.</>,
  ] },
  gestao && { titulo: 'Cadastrar', itens: [
    <><strong>Novo cadastro</strong> serve para membros, congregados e visitantes. Só nome e sexo são sempre obrigatórios.</>,
    <><strong>Cargos</strong> é a lista de cargos usados na igreja, como pastor, presbítero e diácono.</>,
  ] },
]);

export const ajudaMembroForm = (editando: boolean) => montarAjuda(editando ? 'Editar cadastro' : 'Novo cadastro', editando ? 'Atualize os dados pessoais, o contato e as datas da pessoa.' : 'Cadastre membros, congregados e visitantes.', [
  { titulo: 'Preencher', itens: [
    <>Nome e sexo são obrigatórios. O resto pode ser completado depois.</>,
    <>O <strong>e-mail</strong> é usado para escalas, recibos e comunicados. Sem ele, a pessoa não recebe esses avisos.</>,
    <>A <strong>data de nascimento</strong> faz a pessoa aparecer nos aniversariantes e ajuda na matrícula da EBD.</>,
    <>Se começar o endereço, informe ao menos rua, cidade e UF.</>,
    <>As <strong>observações gerais</strong> ficam visíveis para quem acessa a ficha.</>,
  ] },
  editando && { titulo: 'O que não muda por aqui', itens: [
    <>Situação, status, cargo, congregação e dízimo são alterados no menu <strong>Ações</strong> da ficha.</>,
  ] },
]);

export const ajudaMembroFicha = (p: { gestao: boolean; financeiro: boolean; indisponibilidade: boolean }) => montarAjuda('Ficha da pessoa', 'Dados, família e participação da pessoa na igreja.', [
  { titulo: 'O que tem em cada aba', itens: [
    <><strong>Resumo</strong>: dados pessoais, contato e vida na igreja.</>,
    <><strong>Família</strong>: parentes que também estão cadastrados.{p.gestao && ' O vínculo adicionado aqui aparece nos dois cadastros.'}</>,
    p.gestao && <><strong>Histórico</strong>: linha do tempo da pessoa. Registre ali visitas, aconselhamentos e outras observações.</>,
    p.financeiro && <><strong>Financeiro</strong>: contribuições do ano, regularidade do dízimo e o informe anual em PDF.</>,
    <><strong>Ministérios e EBD</strong>: onde a pessoa serve e as classes de que participa.</>,
    p.indisponibilidade && <><strong>Indisponibilidades</strong>: períodos em que a pessoa não pode ser escalada, como férias e viagens.</>,
  ] },
  (p.gestao || p.financeiro) && { titulo: 'Fazer alterações', itens: [
    p.gestao && <><strong>Editar</strong> muda os dados pessoais, o contato e as datas.</>,
    p.gestao && <>No menu <strong>Ações</strong> você altera situação, status e cargo ou transfere de congregação.</>,
    <><strong>Dizimista</strong>, no menu Ações, marca quem é dizimista. O valor de referência é opcional e só ajuda no acompanhamento.</>,
    p.gestao && <>Só é possível <strong>excluir</strong> cadastros sem histórico. Nos outros casos, altere o status.</>,
  ] },
]);

export const ajudaAniversariantes = () => montarAjuda('Aniversariantes', 'Quem faz aniversário em cada mês, dia a dia.', [
  { titulo: 'Usar a lista', itens: [
    <>Use as setas para mudar de mês e <strong>Mês atual</strong> para voltar.</>,
    <>Os ícones ao lado do nome ligam ou escrevem um e-mail para a pessoa.</>,
    <>Falta alguém? Só aparece quem tem data de nascimento no cadastro.</>,
  ] },
]);

export const ajudaCargos = () => montarAjuda('Cargos eclesiásticos', 'Os cargos usados na igreja, como pastor, presbítero e diácono.', [
  { titulo: 'Manter a lista', itens: [
    <><strong>Novo cargo</strong> pede o nome e a ordem. A ordem define como os cargos aparecem nas listas.</>,
    <>Ao <strong>desativar</strong>, quem já tem o cargo continua com ele. O cargo só deixa de aparecer para novos cadastros.</>,
  ] },
  { titulo: 'Dar um cargo a alguém', itens: [
    <>Abra a ficha da pessoa e use <strong>Definir cargo</strong>, no menu Ações.</>,
  ] },
]);
