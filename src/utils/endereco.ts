import type { EnderecoDto } from '../domain/models/common';
import { mascaraCep } from './masks';

export interface EnderecoForm {
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
}

export const ENDERECO_VAZIO: EnderecoForm = { cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '' };

export const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

export function enderecoParaForm(e: EnderecoDto | null | undefined): EnderecoForm {
  if (!e) return { ...ENDERECO_VAZIO };
  return {
    cep: e.cep ? mascaraCep(e.cep) : '', logradouro: e.logradouro ?? '', numero: e.numero ?? '', complemento: e.complemento ?? '',
    bairro: e.bairro ?? '', cidade: e.cidade ?? '', estado: e.estado ?? '',
  };
}

/** Endereço todo em branco vira null (a API trata endereço como opcional). */
export function enderecoParaApi(f: EnderecoForm): EnderecoDto | null {
  const vazio = Object.values(f).every(v => !v.trim());
  if (vazio) return null;
  const ou = (v: string) => v.trim() || null;
  return {
    logradouro: f.logradouro.trim(), numero: ou(f.numero), complemento: ou(f.complemento), bairro: ou(f.bairro),
    cidade: f.cidade.trim(), estado: f.estado.trim(), cep: ou(f.cep),
  };
}

/** Valida o mínimo quando o endereço foi começado: logradouro, cidade e UF. */
export function validarEndereco(f: EnderecoForm, prefixo = 'endereco'): Record<string, string> {
  if (Object.values(f).every(v => !v.trim())) return {};
  const erros: Record<string, string> = {};
  if (!f.logradouro.trim()) erros[`${prefixo}.logradouro`] = 'Informe a rua (ou deixe o endereço em branco).';
  if (!f.cidade.trim()) erros[`${prefixo}.cidade`] = 'Informe a cidade.';
  if (!f.estado.trim()) erros[`${prefixo}.estado`] = 'Informe a UF.';
  return erros;
}

