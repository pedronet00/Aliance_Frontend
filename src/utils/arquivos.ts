import type { ArquivoBaixado } from '../infrastructure/api/apiClient';

/** Abre o arquivo (PDF) numa nova aba. Se o navegador bloquear, baixa. */
export function abrirArquivo({ blob, nomeArquivo }: ArquivoBaixado) {
  const url = URL.createObjectURL(blob);
  // Sem 'noopener' no terceiro argumento: com ele, window.open devolve null e não dá para saber se abriu.
  const janela = window.open(url, '_blank');
  if (janela) janela.opener = null;
  else baixarArquivo({ blob, nomeArquivo });
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Força o download do arquivo com o nome sugerido pela API. */
export function baixarArquivo({ blob, nomeArquivo }: ArquivoBaixado) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
