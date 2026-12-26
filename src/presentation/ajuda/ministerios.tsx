import { montarAjuda } from './tipos';

export const ajudaMinisterios = (gestao: boolean) => montarAjuda('Ministérios', 'As equipes da igreja, quem lidera e quantas pessoas participam.', [
  { titulo: 'Consultar', itens: [
    <>Clique em um ministério para ver integrantes, funções e próximas escalas.</>,
    <><strong>Mostrar desativados</strong> inclui os que não estão mais em uso.</>,
  ] },
  gestao && { titulo: 'Criar um ministério', itens: [
    <>Clique em <strong>Novo ministério</strong> e informe o nome.</>,
    <>Em <strong>Atende</strong>, escolha a igreja toda ou uma congregação. No segundo caso, ele só aceita integrantes e cultos dela.</>,
    <>Marque <strong>É um ministério de louvor</strong> para que os líderes dele possam montar o repertório dos cultos.</>,
    <>Depois, cadastre as funções e só então inclua os integrantes.</>,
  ] },
]);

export const ajudaMinisterio = (gerencia: boolean, gestao: boolean) => montarAjuda('Página do ministério', 'Integrantes, funções e próximas escalas da equipe.', [
  { titulo: 'Consultar', itens: [
    <>Veja o que cada pessoa faz, quem lidera e as próximas escalas do ministério.</>,
  ] },
  gerencia && { titulo: 'Montar a equipe', itens: [
    <>Comece pelas <strong>Funções</strong>, como Vocal, Teclado ou Recepção. São elas que definem as vagas da escala.</>,
    <>Depois use <strong>Incluir</strong> para adicionar pessoas e marcar o que cada uma faz. Quem não tem função não pode ser escalado.</>,
    <>Ao tirar uma pessoa, as escalas em que ela já está não mudam: confira as próximas.</>,
  ] },
  gerencia && { titulo: 'Liderança', itens: [
    gestao
      ? <>Para gerenciar as escalas, o líder precisa estar marcado aqui como líder e ter um usuário com o perfil Líder, ligado ao cadastro de membro.</>
      : <>Só a secretaria ou a administração definem os líderes.</>,
  ] },
  gerencia && { titulo: 'Escalar', itens: [
    <><strong>Montar escala</strong> cria uma escala deste ministério para um culto ou outra data.</>,
  ] },
]);
