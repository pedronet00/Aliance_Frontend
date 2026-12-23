// Máscaras aplicadas enquanto o usuário digita. Para enviar, use somenteDigitos() quando a API pedir.

export const somenteDigitos = (v: string) => v.replace(/\D/g, '');

export function mascaraCpf(v: string) {
  return somenteDigitos(v).slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function mascaraCnpj(v: string) {
  return somenteDigitos(v).slice(0, 14)
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export function mascaraTelefone(v: string) {
  const d = somenteDigitos(v).slice(0, 11);
  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d{1,4})$/, '$1-$2');
  return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2');
}

export function mascaraCep(v: string) {
  return somenteDigitos(v).slice(0, 8).replace(/(\d{5})(\d{1,3})$/, '$1-$2');
}

/**
 * Máscara de moeda: os dígitos digitados viram centavos ("123456" → "1.234,56").
 * Use lerMoeda() para obter o número.
 */
export function mascaraMoeda(v: string) {
  const d = somenteDigitos(v).replace(/^0+(?=\d)/, '');
  if (!d) return '';
  const centavos = parseInt(d, 10);
  return (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** "1.234,56" → 1234.56 (ou null se vazio). */
export function lerMoeda(v: string): number | null {
  if (!v.trim()) return null;
  const n = Number(v.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

/** 1234.56 → "1.234,56" (para preencher o campo). */
export const moedaParaCampo = (n: number | null | undefined) =>
  n == null ? '' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
