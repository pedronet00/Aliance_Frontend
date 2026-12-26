import { montarAjuda } from './tipos';

export const ajudaEscalas = (gerencia: boolean) => montarAjuda('Escalas', 'Quem serve em cada culto ou evento e quem já confirmou presença.', [
  { titulo: 'Encontrar uma escala', itens: [
    <>Ao abrir, a tela mostra as escalas dos próximos 60 dias. Mude as datas para ver outro período, de até um ano.</>,
    <>Filtre por ministério ou situação. <strong>Rascunho</strong> ainda não foi avisada à equipe; <strong>Publicada</strong> já foi.</>,
    <>Clique no culto ou evento para ver as pessoas e as respostas.</>,
  ] },
  gerencia ? { titulo: 'Criar uma escala', itens: [
    <>Clique em <strong>Nova escala</strong> e escolha o ministério.</>,
    <>Ligue a escala a um culto da agenda ou use <strong>Outra data</strong> para ensaios e eventos.</>,
    <>Ela nasce em rascunho: escale as pessoas e depois publique para avisar a equipe.</>,
  ] } : { titulo: 'Quem monta', itens: [<>As escalas são montadas pelos líderes dos ministérios e pela secretaria.</>] },
]);

export const ajudaEscala = (gerencia: boolean) => montarAjuda('Página da escala', 'As pessoas escaladas em cada função e a resposta de cada uma.', [
  gerencia && { titulo: 'Montar a equipe', itens: [
    <>Em cada função, escolha a pessoa e clique em <strong>Escalar</strong>. Só aparece quem exerce aquela função no ministério.</>,
    <>Se a pessoa não puder ser escalada, por exemplo por indisponibilidade na data, o motivo aparece junto da função.</>,
    <>O <strong>X</strong> tira a pessoa da escala.</>,
  ] },
  gerencia && { titulo: 'Publicar e avisar', itens: [
    <><strong>Publicar</strong> envia um e-mail com o link para confirmar ou recusar.</>,
    <>Quem não tem e-mail no cadastro precisa ser avisado pessoalmente. A tela mostra quem são.</>,
    <>Depois de publicada, quem você incluir recebe o e-mail na hora, e quem você tirar também é avisado.</>,
    <>Use o ícone de <strong>reenviar</strong> para quem ainda não respondeu.</>,
    <><strong>Gerar mensagem</strong> monta um texto com a escala para você copiar e colar no grupo da equipe.</>,
  ] },
  { titulo: 'Acompanhar as respostas', itens: [
    <>Com a escala publicada, os números mostram quem confirmou, quem não respondeu e quem recusou.</>,
    gerencia && <>Se alguém recusar, tire a pessoa e escale outra na mesma função.</>,
    gerencia && <>Escalas publicadas que já passaram ficam só para consulta.</>,
  ] },
]);

export const ajudaMinhasEscalas = () => montarAjuda('Minhas escalas', 'Onde você vai servir e os dias em que não pode.', [
  { titulo: 'Responder', itens: [
    <>Clique em <strong>Confirmar</strong> se vai servir ou em <strong>Não posso</strong> para avisar o líder. O motivo é opcional.</>,
    <>Mudou de ideia? Dá para trocar a resposta até o culto ou evento começar.</>,
    <>Se você tem mais de uma função na mesma escala, uma resposta vale para todas.</>,
  ] },
  { titulo: 'Avisar quando não pode servir', itens: [
    <>Em <strong>Quando você não pode servir</strong>, registre férias, viagens e compromissos. Nesses dias você não pode ser escalado(a).</>,
    <>Para voltar a ficar disponível, remova o período.</>,
    <>Registrar um período não responde às escalas em que você já está: responda cada uma acima.</>,
  ] },
  { titulo: 'Não aparece nada?', itens: [
    <>Só aparecem escalas já publicadas pelo ministério.</>,
    <>Seu usuário precisa estar ligado ao seu cadastro de membro. Quem faz isso é o administrador da igreja.</>,
  ] },
]);
