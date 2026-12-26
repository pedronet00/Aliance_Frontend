import { montarAjuda, type AjudaTela } from './tipos';

export function ajudaMusicas(podeLouvor: boolean): AjudaTela {
  return {
    titulo: 'Como usar: Músicas',
    resumo: 'O acervo de músicas da igreja. É daqui que saem as músicas do repertório de cada culto.',
    secoes: [
      {
        titulo: 'Encontrar uma música',
        itens: [
          <><strong>Buscar</strong> procura pelo título ou pelo artista.</>,
          <><strong>Tag</strong> e <strong>Tom original</strong> reduzem a lista. Clicar em uma tag na tabela também filtra por ela.</>,
          <><strong>Ordenar por</strong> “Há mais tempo sem tocar” ajuda a variar o repertório.</>,
          <><strong>Mostrar desativadas</strong> inclui as músicas que a igreja deixou de usar.</>,
        ],
      },
      {
        titulo: 'Ver letra, cifra e histórico',
        itens: [
          <>Clique no título para abrir a música, com letra, cifra, links e os últimos cultos em que ela foi tocada.</>,
          <><strong>Vezes tocada</strong> e <strong>Última vez</strong> são automáticos: contam quando o culto com a música no repertório acontece.</>,
          <><strong>Mais tocadas</strong>, no topo da tela, mostra as músicas mais usadas em um período.</>,
        ],
      },
      podeLouvor
        ? {
          titulo: 'Cadastrar e manter',
          itens: [
            <><strong>Nova música</strong> abre o cadastro. Só o título é obrigatório; o resto pode ser preenchido depois.</>,
            <>Nas <strong>tags</strong>, separe por vírgula. Ex.: adoração, ceia, rápida.</>,
            <>Para <strong>editar</strong> ou <strong>desativar</strong>, abra a música. A desativada sai da montagem do repertório, mas o histórico fica guardado.</>,
          ],
        }
        : {
          titulo: 'Quem pode cadastrar',
          itens: [<>Cadastrar, editar e desativar músicas cabe à gestão da igreja e à liderança do louvor.</>],
        },
      ...(podeLouvor ? [{
        titulo: 'Usar no culto',
        itens: [<>Abra o culto e, em <strong>Repertório</strong>, clique em <strong>Montar</strong>. Lá você define a ordem, o tom e quem ministra cada música.</>],
      }] : []),
    ],
  };
}

export const ajudaMusicaFicha = (podeLouvor: boolean) => montarAjuda('Página da música', 'Tudo sobre uma música: letra, cifra, links e quando ela foi tocada.', [
  { titulo: 'Consultar', itens: [
    <>Alterne entre <strong>Letra</strong> e <strong>Cifra</strong> nas abas.</>,
    <>Os botões <strong>Vídeo</strong>, <strong>Áudio</strong> e <strong>Cifra</strong> abrem os links cadastrados em outra aba.</>,
    <>Clique em uma <strong>tag</strong> para ver as outras músicas com ela.</>,
    <><strong>Últimas execuções</strong> mostra os cultos em que ela foi tocada, com o tom e quem ministrou.</>,
  ] },
  podeLouvor && { titulo: 'Manter', itens: [
    <><strong>Editar</strong> altera os dados, a letra, a cifra e os links.</>,
    <><strong>Desativar</strong> tira a música da montagem do repertório. O histórico é mantido e dá para reativar depois.</>,
  ] },
]);

export const ajudaMusicaForm = () => montarAjuda('Cadastro de música', 'Só o título é obrigatório. O resto pode ser preenchido aos poucos.', [
  { titulo: 'Preencher', itens: [
    <><strong>Tom original</strong> já vem sugerido quando a música entra em um repertório.</>,
    <><strong>BPM</strong> é o andamento da música, entre 20 e 300.</>,
    <><strong>Tags</strong> ajudam a encontrar a música depois. Separe por vírgula. Ex.: adoração, ceia, rápida.</>,
    <>Nos <strong>links</strong>, cole o endereço completo, começando com https://.</>,
    <>Na <strong>cifra</strong>, os espaços são mantidos: posicione os acordes acima da letra.</>,
  ] },
]);

export const ajudaMaisTocadas = () => montarAjuda('Mais tocadas', 'As 20 músicas mais usadas nos cultos de um período.', [
  { titulo: 'Entender a lista', itens: [
    <>Ao abrir, a tela mostra os últimos três meses. Use os atalhos ou as datas para mudar o período.</>,
    <>Só conta o repertório dos cultos que já aconteceram.</>,
    <>Clique em uma música para abrir a página dela.</>,
  ] },
]);

export const ajudaRepertorio = () => montarAjuda('Repertório do culto', 'Escolha as músicas do culto, a ordem, o tom e quem ministra cada uma.', [
  { titulo: 'Montar', itens: [
    <>Em <strong>Músicas da igreja</strong>, busque e clique em <strong>+</strong> para adicionar. O selo “Na lista” indica as que já foram escolhidas, mas a mesma música pode entrar duas vezes.</>,
    <>Ordene por “Há mais tempo sem tocar” para variar as músicas.</>,
    <><strong>Cadastrar nova</strong> abre o cadastro em outra aba, sem perder o que você montou.</>,
  ] },
  { titulo: 'Ajustar cada música', itens: [
    <>Use as setas ou arraste o número para mudar a <strong>ordem</strong>.</>,
    <>Defina o <strong>tom</strong> deste culto, <strong>quem ministra</strong> e uma <strong>observação</strong>, como “só o refrão, 2x”.</>,
    <>O <strong>X</strong> tira a música deste repertório. Ela continua no acervo da igreja.</>,
  ] },
  { titulo: 'Salvar', itens: [
    <>Nada é gravado até você clicar em <strong>Salvar repertório</strong>.</>,
    <>Se aparecerem avisos no topo depois de salvar, confira: o repertório já foi salvo mesmo assim.</>,
  ] },
]);
