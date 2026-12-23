import type { DataIso, Id, ItemDto } from './common';

export interface PeriodoRequest { titulo: string; revista: string | null; tema: string | null; inicio: DataIso; fim: DataIso; }
export interface LicaoRequest { numero: number; titulo: string; data: DataIso | null; textoAureo: string | null; }
export interface LicaoResponse { id: Id; numero: number; titulo: string; data: DataIso | null; textoAureo: string | null; }
export interface PeriodoResponse {
  id: Id; titulo: string; revista: string | null; tema: string | null; inicio: DataIso; fim: DataIso; atual: boolean; licoes: LicaoResponse[];
}

export interface ClasseRequest { congregacaoId: Id | null; nome: string; idadeMinima: number | null; idadeMaxima: number | null; localId: Id | null; }
export interface ClasseResumoResponse {
  id: Id; nome: string; congregacaoId: Id; congregacao: string; idadeMinima: number | null; idadeMaxima: number | null; local: string | null;
  ativa: boolean; professores: string[]; alunos: number;
}
export interface AlunoResponse { membroId: Id; nome: string; idade: number | null; telefone: string | null; dataMatricula: DataIso; }
export interface ClasseResponse {
  id: Id; nome: string; congregacaoId: Id; congregacao: string; idadeMinima: number | null; idadeMaxima: number | null;
  localId: Id | null; local: string | null; ativa: boolean; professores: ItemDto[]; alunos: AlunoResponse[];
}

export interface ChamadaItemRequest { membroId: Id; presente: boolean; trouxeBiblia: boolean; trouxeRevista: boolean; }
export interface RegistrarAulaRequest {
  classeId: Id; data: DataIso; licaoId: Id | null; professorId: Id | null; visitantes: number; oferta: number; observacoes: string | null;
  chamada: ChamadaItemRequest[];
}
export interface ChamadaResponse { membroId: Id; nome: string; presente: boolean; trouxeBiblia: boolean; trouxeRevista: boolean; }
export interface AulaResponse {
  id: Id; classeId: Id; classe: string; data: DataIso; licaoId: Id | null; licao: string | null; professorId: Id | null; professor: string | null;
  matriculados: number; presentes: number; ausentes: number; visitantes: number; biblias: number; revistas: number; oferta: number;
  observacoes: string | null; chamada: ChamadaResponse[];
}
export interface AulaResumoResponse { id: Id; classeId: Id; classe: string; data: DataIso; licao: string | null; presentes: number; visitantes: number; oferta: number; }
export interface ClasseNoDomingoResponse {
  classeId: Id; classe: string; congregacaoId: Id; congregacao: string; aulaRegistrada: boolean; matriculados: number; presentes: number; ausentes: number; visitantes: number;
  biblias: number; revistas: number; oferta: number;
}
export interface RelatorioDomingoResponse {
  data: DataIso; classes: ClasseNoDomingoResponse[]; matriculados: number; presentes: number; ausentes: number; visitantes: number;
  biblias: number; revistas: number; oferta: number; percentualPresenca: number;
}
export interface FrequenciaAlunoResponse { membroId: Id; nome: string; aulas: number; presencas: number; percentual: number; faltasSeguidas: number; }
