/** Identificador (Guid) vindo da API. */
export type Id = string;
/** Data pura (`DateOnly`) no formato `yyyy-MM-dd`. */
export type DataIso = string;
/** Data e hora sem fuso: horário de Brasília (cultos, escalas) ou UTC sem "Z" (auditoria). */
export type DataHoraIso = string;
/** Hora (`TimeOnly`) no formato `HH:mm:ss`. */
export type HoraIso = string;

export interface PagedResult<T> {
  itens: T[];
  pagina: number;
  tamanhoPagina: number;
  total: number;
  totalPaginas: number;
}

export interface Paginacao {
  pagina?: number;
  tamanhoPagina?: number;
}

export interface EnderecoDto {
  logradouro: string;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string;
  estado: string;
  cep: string | null;
}

/** Item simples (id + nome) usado em combos e referências. */
export interface ItemDto {
  id: Id;
  nome: string;
}

export interface TotalPorChave<T> {
  chave: T;
  total: number;
  quantidade: number;
}
