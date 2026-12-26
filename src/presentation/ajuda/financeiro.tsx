import { montarAjuda } from './tipos';

export const ajudaResumoFinanceiro = () => montarAjuda('Resumo financeiro', 'Quanto entrou no período, de que forma e por qual tipo.', [
  { titulo: 'Escolher o que ver', itens: [
    <>Use os atalhos de período ou escolha as datas. Ao abrir, a tela mostra o mês atual.</>,
    <>Quem acessa mais de uma congregação pode ver todas juntas ou uma por vez.</>,
  ] },
  { titulo: 'Entender os números', itens: [
    <><strong>Total confirmado</strong> não inclui estornos, que aparecem à parte.</>,
    <><strong>Dízimo médio</strong> é o total de dízimos dividido pelos dizimistas que contribuíram.</>,
    <><strong>Lançamentos</strong> abre a lista que forma esses totais.</>,
  ] },
]);

export const ajudaContribuicoes = () => montarAjuda('Contribuições', 'Todos os lançamentos, cada um com o seu recibo.', [
  { titulo: 'Encontrar um lançamento', itens: [
    <>Escolha o período. Ao abrir, a tela mostra o mês atual, então mude as datas para achar algo mais antigo.</>,
    <><strong>Buscar</strong> procura pelo nome ou pelo número do recibo.</>,
    <>Filtre por tipo, forma de pagamento ou situação. O total <strong>Confirmado</strong> acompanha os filtros.</>,
  ] },
  { titulo: 'Recibos e correções', itens: [
    <>Clique em uma linha para abrir, baixar ou enviar o recibo.</>,
    <>Lançou errado? Abra o lançamento, use <strong>Estornar</strong> e lance de novo. O estorno fica registrado, mas não soma no total.</>,
  ] },
]);

export const ajudaContribuicao = () => montarAjuda('Recibo', 'Os dados de um lançamento e o recibo dele.', [
  { titulo: 'Recibo', itens: [
    <><strong>Abrir recibo</strong> mostra o PDF para conferir ou imprimir. <strong>Baixar PDF</strong> salva o arquivo.</>,
    <><strong>Enviar por e-mail</strong> manda para o e-mail do cadastro. Só aparece quando quem contribuiu é membro cadastrado.</>,
  ] },
  { titulo: 'Corrigir um erro', itens: [
    <>Um lançamento não pode ser editado. Use <strong>Estornar</strong>, informe o motivo e faça um novo lançamento.</>,
    <>O valor estornado sai dos totais, mas o registro continua no histórico. O estorno não pode ser desfeito.</>,
  ] },
]);

export const ajudaLancarContribuicao = () => montarAjuda('Lançar contribuição', 'Registre dízimos, ofertas e outras entradas. Cada lançamento gera um recibo numerado.', [
  { titulo: 'Preencher', itens: [
    <>Informe o valor, o tipo e a forma de pagamento.</>,
    <>O <strong>dízimo</strong> sempre fica ligado a um membro. Os outros tipos aceitam membro, outra pessoa ou anônimo.</>,
    <><strong>Mês de referência</strong> é o mês a que o dízimo se refere, que pode ser diferente da data em que ele foi entregue.</>,
    <>Em <strong>Culto</strong>, aparecem os cultos do dia escolhido. Com ele, o valor entra na arrecadação daquele culto.</>,
  ] },
  { titulo: 'Lançar vários seguidos', itens: [
    <>Depois de registrar, data, culto, tipo e forma continuam preenchidos. Basta informar o próximo valor e a pessoa.</>,
    <>O rodapé soma o que você lançou desde que abriu a tela, o que ajuda a conferir com o envelope ou o caixa.</>,
  ] },
  { titulo: 'Recibo', itens: [
    <>Se o membro tem e-mail, o recibo pode ir direto para ele. Desmarque a opção se não quiser enviar.</>,
    <>O recibo também pode ser aberto ou baixado logo após o lançamento.</>,
  ] },
]);

export const ajudaDizimistas = () => montarAjuda('Dizimistas', 'Em quais meses cada dizimista entregou o dízimo.', [
  { titulo: 'Entender a tabela', itens: [
    <><strong>✓</strong> indica dízimo entregue e <strong>–</strong>, mês sem dízimo. Vale o mês de referência, não a data da entrega.</>,
    <><strong>Em dia</strong> é quem entregou o mês atual ou o anterior. Os demais aparecem em <strong>Sem entrega recente</strong>.</>,
    <>Clique em um nome para ver as contribuições da pessoa.</>,
  ] },
  { titulo: 'Falta alguém?', itens: [
    <>Só aparece quem está marcado como dizimista. Marque na ficha da pessoa, no menu <strong>Ações</strong>, em <strong>Dizimista</strong>.</>,
  ] },
]);
