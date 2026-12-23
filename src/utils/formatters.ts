import { format, isValid, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const numero = new Intl.NumberFormat('pt-BR');

/** R$ 1.234,56 */
export const formatarMoeda = (valor: number | null | undefined) => (valor == null ? '—' : moeda.format(valor));

/** 1.234 */
export const formatarNumero = (valor: number | null | undefined) => (valor == null ? '—' : numero.format(valor));

/** 12,5% */
export const formatarPercentual = (valor: number | null | undefined, casas = 0) =>
  valor == null ? '—' : `${valor.toLocaleString('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: 0 })}%`;

const soDigitos = (v: string | null | undefined) => (v ?? '').replace(/\D/g, '');

export function formatarCpf(cpf: string | null | undefined) {
  const d = soDigitos(cpf);
  return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : cpf || '—';
}

export function formatarCnpj(cnpj: string | null | undefined) {
  const d = soDigitos(cnpj);
  return d.length === 14 ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : cnpj || '—';
}

export function formatarTelefone(tel: string | null | undefined) {
  const d = soDigitos(tel);
  if (d.length === 11) return d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  if (d.length === 10) return d.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  return tel || '—';
}

export function formatarCep(cep: string | null | undefined) {
  const d = soDigitos(cep);
  return d.length === 8 ? d.replace(/(\d{5})(\d{3})/, '$1-$2') : cep || '—';
}

// ---------------------------------------------------------------------------
// Datas
// - DateOnly ("2026-12-27"): data pura, sem fuso.
// - Horário de culto/escala ("2026-12-27T19:00:00"): já está em Brasília. Exibe como veio.
// - Auditoria (dataCriacao, enviadoEm...): UTC. A API manda sem "Z"; convertemos para o horário local.
// ---------------------------------------------------------------------------

/** Lê data pura ou data/hora local (sem fuso) como horário local, sem deslocar. */
export function lerDataLocal(valor: string | null | undefined): Date | null {
  if (!valor) return null;
  const d = parseISO(valor.replace(/Z$/, ''));
  return isValid(d) ? d : null;
}

/** Lê data/hora UTC da API (com ou sem "Z") e devolve o instante correto. */
export function lerDataUtc(valor: string | null | undefined): Date | null {
  if (!valor) return null;
  const temFuso = /([zZ]|[+-]\d{2}:?\d{2})$/.test(valor);
  const d = parseISO(temFuso ? valor : `${valor}Z`);
  return isValid(d) ? d : null;
}

const fmt = (d: Date | null, padrao: string) => (d ? format(d, padrao, { locale: ptBR }) : '—');

/** 27/12/2026 (data pura ou horário local) */
export const formatarData = (valor: string | null | undefined) => fmt(lerDataLocal(valor), 'dd/MM/yyyy');
/** 27/12/2026 19:00 (horário de culto/escala, sem converter fuso) */
export const formatarDataHora = (valor: string | null | undefined) => fmt(lerDataLocal(valor), "dd/MM/yyyy HH:mm");
/** 19:00 */
export const formatarHora = (valor: string | null | undefined) => fmt(lerDataLocal(valor), 'HH:mm');
/** domingo, 27 de dezembro */
export const formatarDataExtenso = (valor: string | null | undefined) => fmt(lerDataLocal(valor), "EEEE, d 'de' MMMM");
/** dom., 27/12 */
export const formatarDiaCurto = (valor: string | null | undefined) => fmt(lerDataLocal(valor), 'EEE, dd/MM');
/** Auditoria em UTC → 22/12/2026 20:22 no horário do navegador */
export const formatarDataHoraUtc = (valor: string | null | undefined) => fmt(lerDataUtc(valor), 'dd/MM/yyyy HH:mm');
export const formatarDataUtc = (valor: string | null | undefined) => fmt(lerDataUtc(valor), 'dd/MM/yyyy');
/** "19:00:00" (TimeOnly) → "19:00" */
export const formatarHoraSimples = (hora: string | null | undefined) => (hora ? hora.slice(0, 5) : '—');

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
/** 1 → "Janeiro" */
export const nomeDoMes = (mes: number) => MESES[mes - 1] ?? '';
/** 1 → "Jan" */
export const nomeDoMesCurto = (mes: number) => (MESES[mes - 1] ?? '').slice(0, 3);
/** "2026-03-01" → "Março/2026" */
export function formatarCompetencia(valor: string | null | undefined) {
  const d = lerDataLocal(valor);
  return d ? `${nomeDoMes(d.getMonth() + 1)}/${d.getFullYear()}` : '—';
}

// Conversões para envio ------------------------------------------------------

/** Date → "yyyy-MM-dd" (data local). */
export const paraDataIso = (d: Date) => format(d, 'yyyy-MM-dd');
/** Date → "yyyy-MM-ddTHH:mm:ss" (horário local, sem fuso). */
export const paraDataHoraIso = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm:ss");
/** Hoje em "yyyy-MM-dd". */
export const hojeIso = () => paraDataIso(new Date());
/** Valor de <input type="datetime-local"> ("2026-12-27T19:00") ↔ API ("2026-12-27T19:00:00"). */
export const deInputDataHora = (v: string) => (v ? (v.length === 16 ? `${v}:00` : v) : '');
export const paraInputDataHora = (v: string | null | undefined) => (v ? v.slice(0, 16) : '');

/** Iniciais para avatar: "Maria da Silva" → "MS". */
export function iniciais(nome: string | null | undefined) {
  const partes = (nome ?? '').trim().split(/\s+/).filter(p => p.length > 2 || /^[A-ZÀ-Ú]/.test(p));
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}
