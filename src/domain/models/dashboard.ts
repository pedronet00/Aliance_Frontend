import type { DataIso, Id } from './common';
import type { CultoResumoResponse } from './culto';

export interface MembresiaPainel { membros: number; congregados: number; visitantes: number; novosNoMes: number; batismosNoAno: number; dizimistas: number; }
export interface AniversariantePainel { id: Id; nome: string; data: DataIso; idade: number; }
export interface FinanceiroPainel {
  totalMes: number; dizimos: number; ofertas: number; outros: number; totalMesAnterior: number; variacaoPercentual: number | null;
  dizimistasQueContribuiram: number; totalDizimistas: number;
}
export interface EscalasPainel { rascunhosFuturos: number; confirmacoesPendentes: number; recusas: number; }
export interface EbdPainel { data: DataIso; matriculados: number; presentes: number; visitantes: number; percentualPresenca: number; oferta: number; }
export interface DashboardResponse {
  membresia: MembresiaPainel;
  aniversariantesDaSemana: AniversariantePainel[];
  /** Nulo para quem não acessa o financeiro. */
  financeiro: FinanceiroPainel | null;
  proximosCultos: CultoResumoResponse[];
  escalas: EscalasPainel;
  ebd: EbdPainel | null;
}
