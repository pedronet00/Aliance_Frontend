import { montarAjuda } from './tipos';

export const ajudaCultos = (gestao: boolean) => montarAjuda('Cultos', 'A agenda de cultos da igreja, mês a mês.', [
  { titulo: 'Ver a agenda', itens: [
    <>Use as setas para mudar de mês e <strong>Hoje</strong> para voltar ao mês atual.</>,
    <>Alterne entre <strong>Calendário</strong> e <strong>Lista</strong>. No celular, a agenda aparece sempre em lista.</>,
    <>Filtre por tipo de culto ou situação. A cor de cada culto é a do tipo dele.</>,
    <>Clique em um culto para ver responsáveis, escalas, repertório e público.</>,
  ] },
  gestao && { titulo: 'Criar cultos', itens: [
    <><strong>Agendar culto</strong> cria um culto avulso. No calendário, o <strong>+</strong> do dia já traz a data preenchida.</>,
    <><strong>Gerar agenda</strong> cria de uma vez os cultos que se repetem toda semana, até 6 meses por vez. Os que já existem não são duplicados.</>,
    <>Em <strong>Configurações</strong> ficam as programações semanais, os tipos de culto e os locais.</>,
  ] },
]);

export const ajudaConfiguracoesCultos = () => montarAjuda('Configurações de cultos', 'A base da agenda: o que se repete toda semana, os tipos de culto e os locais.', [
  { titulo: 'Por onde começar', itens: [
    <>Cadastre primeiro os <strong>Locais</strong> e os <strong>Tipos de culto</strong>. As programações usam os dois.</>,
    <>Depois cadastre as <strong>Programações semanais</strong> e use <strong>Gerar agenda</strong> para criar os cultos.</>,
  ] },
  { titulo: 'O que tem em cada aba', itens: [
    <><strong>Programações semanais</strong>: os cultos fixos, com dia, horário, duração e local. Ex.: domingo, 19h.</>,
    <><strong>Tipos de culto</strong>: o nome e a cor que aparecem na agenda.</>,
    <><strong>Locais</strong>: templo, salas, locais externos ou transmissão on-line. Local externo precisa de endereço.</>,
  ] },
  { titulo: 'Mudar ou desativar', itens: [
    <>Mudar uma programação vale só para os próximos cultos gerados. Os que já estão na agenda não mudam.</>,
    <>Desativar não apaga nada: o item só deixa de ser usado em novos cultos.</>,
    <>Antes de desativar um local, altere as programações ativas que acontecem nele.</>,
  ] },
]);

export const ajudaCulto = (p: { gestao: boolean; financeiro: boolean; escalas: boolean; louvor: boolean }) => montarAjuda('Página do culto', 'Tudo sobre um culto: quem conduz, quem serve, o que será cantado e como foi.', [
  { titulo: 'Consultar', itens: [
    <>Veja data, local, pregador, dirigente, escalas e repertório.</>,
    <>Clique em uma escala ou música para abrir os detalhes.</>,
  ] },
  p.gestao && { titulo: 'Antes do culto', itens: [
    <>Em <strong>Responsáveis</strong>, clique em <strong>Definir</strong> para escolher o pregador (membro ou convidado) e o dirigente.</>,
    <><strong>Editar</strong> muda data, horário, local e tema. Se mudar o horário e houver escala publicada, a equipe recebe um e-mail e precisa confirmar de novo.</>,
    <><strong>Cancelar culto</strong>, no menu Ações, pede o motivo e avisa por e-mail a equipe das escalas publicadas, se o culto ainda não começou.</>,
    <>Dá para <strong>reabrir</strong> um culto cancelado, mas a equipe não é avisada sozinha: reenvie o convite pela escala.</>,
    <>Só é possível <strong>excluir</strong> cultos agendados sem escalas, repertório, visitantes ou contribuições.</>,
  ] },
  (p.escalas || p.louvor) && { titulo: 'Equipe e músicas', itens: [
    p.escalas && <>Em <strong>Escalas</strong>, clique em <strong>Montar</strong> para escalar um ministério. O botão aparece até o culto começar.</>,
    p.escalas && <><strong>Gerar mensagem</strong> monta um texto com as escalas do culto para copiar e colar no grupo. Você escolhe quais entram.</>,
    p.louvor && <>Em <strong>Repertório</strong>, clique em <strong>Montar</strong> ou <strong>Editar</strong> para escolher as músicas.</>,
  ] },
  p.gestao && { titulo: 'Depois que o culto começa', itens: [
    <><strong>Registrar realização</strong> guarda o público e as decisões, que entram nos relatórios. Deixe em branco o que não foi contado.</>,
    <>Em <strong>Visitantes</strong>, registre quem veio. Só o nome é obrigatório. Depois, <strong>Cadastrar</strong> leva a pessoa para a membresia.</>,
  ] },
  p.financeiro && { titulo: 'Arrecadação', itens: [
    <><strong>Lançar</strong> abre o lançamento de contribuição já ligado a este culto.</>,
  ] },
]);
