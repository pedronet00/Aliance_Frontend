import type { Perfil } from '../domain/models/enums';

/**
 * Espelho das policies da API (Aliance.API/Configurations/Policies.cs).
 * Serve só para esconder o que o perfil não acessa: quem barra de verdade é a API.
 */
export type Policy = 'SuperAdmin' | 'Administracao' | 'Gestao' | 'Financeiro' | 'Ministerios' | 'Igreja';

const PERFIS_POR_POLICY: Record<Policy, Perfil[]> = {
  SuperAdmin: ['SuperAdmin'],
  Administracao: ['SuperAdmin', 'Administrador'],
  Gestao: ['SuperAdmin', 'Administrador', 'Secretaria'],
  Financeiro: ['SuperAdmin', 'Administrador', 'Tesouraria'],
  Ministerios: ['SuperAdmin', 'Administrador', 'Secretaria', 'Lider'],
  Igreja: ['SuperAdmin', 'Administrador', 'Secretaria', 'Tesouraria', 'Lider'],
};

export function atendePolicy(perfis: readonly Perfil[], policy: Policy): boolean {
  return PERFIS_POR_POLICY[policy].some(p => perfis.includes(p));
}
