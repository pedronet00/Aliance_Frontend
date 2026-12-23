import type {
  CategoriaEmail, DestinoComunicado, DiaSemana, EstadoCivil, FormaAdmissao, FormaPagamento, OrdenacaoMusicas,
  Parentesco, Perfil, SituacaoMembro, Sexo, StatusConfirmacao, StatusContribuicao, StatusCulto, StatusEscala,
  StatusMembro, TipoContribuicao, TipoEventoMembro, TipoLocal,
} from './enums';

// Único lugar com os rótulos em português dos enums da API.

export const ROTULO_PERFIL: Record<Perfil, string> = {
  SuperAdmin: 'Equipe Aliance',
  Administrador: 'Administrador',
  Secretaria: 'Secretaria',
  Tesouraria: 'Tesouraria',
  Lider: 'Líder de ministério',
};

export const ROTULO_SEXO: Record<Sexo, string> = { Masculino: 'Masculino', Feminino: 'Feminino' };

export const ROTULO_ESTADO_CIVIL: Record<EstadoCivil, string> = {
  Solteiro: 'Solteiro(a)', Casado: 'Casado(a)', Divorciado: 'Divorciado(a)', Viuvo: 'Viúvo(a)', UniaoEstavel: 'União estável',
};

export const ROTULO_SITUACAO: Record<SituacaoMembro, string> = { Membro: 'Membro', Congregado: 'Congregado', Visitante: 'Visitante' };

export const ROTULO_STATUS_MEMBRO: Record<StatusMembro, string> = {
  Ativo: 'Ativo', Inativo: 'Inativo', EmDisciplina: 'Em disciplina', Transferido: 'Transferido', Falecido: 'Falecido', Desligado: 'Desligado',
};

export const ROTULO_FORMA_ADMISSAO: Record<FormaAdmissao, string> = {
  Batismo: 'Batismo', Transferencia: 'Transferência', Aclamacao: 'Aclamação', ProfissaoDeFe: 'Profissão de fé', Reconciliacao: 'Reconciliação',
};

export const ROTULO_PARENTESCO: Record<Parentesco, string> = {
  Conjuge: 'Cônjuge', Filho: 'Filho(a)', Responsavel: 'Pai/Mãe ou responsável', Irmao: 'Irmão(ã)', Outro: 'Outro',
};

export const ROTULO_EVENTO_MEMBRO: Record<TipoEventoMembro, string> = {
  Cadastro: 'Cadastro', Admissao: 'Admissão', Batismo: 'Batismo', MudancaStatus: 'Mudança de status',
  MudancaSituacao: 'Mudança de situação', TransferenciaCongregacao: 'Transferência de congregação', Cargo: 'Cargo',
  EntradaMinisterio: 'Entrada em ministério', SaidaMinisterio: 'Saída de ministério', Observacao: 'Observação',
};

export const ROTULO_TIPO_CONTRIBUICAO: Record<TipoContribuicao, string> = {
  Dizimo: 'Dízimo', Oferta: 'Oferta', Missoes: 'Missões', Campanha: 'Campanha', Voto: 'Voto', Outro: 'Outro',
};

export const ROTULO_FORMA_PAGAMENTO: Record<FormaPagamento, string> = {
  Dinheiro: 'Dinheiro', Pix: 'Pix', CartaoDebito: 'Cartão de débito', CartaoCredito: 'Cartão de crédito',
  Transferencia: 'Transferência', Cheque: 'Cheque', Boleto: 'Boleto',
};

export const ROTULO_STATUS_CONTRIBUICAO: Record<StatusContribuicao, string> = { Confirmada: 'Confirmada', Estornada: 'Estornada' };

export const ROTULO_TIPO_LOCAL: Record<TipoLocal, string> = {
  Templo: 'Templo', Salao: 'Salão', Sala: 'Sala', Externo: 'Externo', Online: 'On-line',
};

export const ROTULO_STATUS_CULTO: Record<StatusCulto, string> = { Agendado: 'Agendado', Realizado: 'Realizado', Cancelado: 'Cancelado' };

export const ROTULO_DIA_SEMANA: Record<DiaSemana, string> = {
  Sunday: 'Domingo', Monday: 'Segunda-feira', Tuesday: 'Terça-feira', Wednesday: 'Quarta-feira',
  Thursday: 'Quinta-feira', Friday: 'Sexta-feira', Saturday: 'Sábado',
};
/** Ordem de exibição (domingo primeiro), igual ao `getDay()` do JavaScript. */
export const DIAS_SEMANA: DiaSemana[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const ROTULO_STATUS_ESCALA: Record<StatusEscala, string> = { Rascunho: 'Rascunho', Publicada: 'Publicada' };

export const ROTULO_CONFIRMACAO: Record<StatusConfirmacao, string> = { Pendente: 'Pendente', Confirmado: 'Confirmado', Recusado: 'Recusado' };

export const ROTULO_ORDENACAO_MUSICAS: Record<OrdenacaoMusicas, string> = {
  Titulo: 'Título (A–Z)', MaisTocadas: 'Mais tocadas', HaMaisTempoSemTocar: 'Há mais tempo sem tocar',
};

export const ROTULO_CATEGORIA_EMAIL: Record<CategoriaEmail, string> = {
  Convite: 'Convite', RecuperacaoSenha: 'Recuperação de senha', Escala: 'Escala', LembreteEscala: 'Lembrete de escala',
  Aniversario: 'Aniversário', ReciboContribuicao: 'Recibo de contribuição', Comunicado: 'Comunicado',
};

export const ROTULO_DESTINO_COMUNICADO: Record<DestinoComunicado, string> = {
  TodaIgreja: 'Toda a igreja', Congregacao: 'Uma congregação', Ministerio: 'Um ministério', ClasseEbd: 'Uma classe da EBD',
};

/** Pares [valor, rótulo] para montar <select> a partir de um mapa de rótulos. */
export function opcoes<T extends string>(mapa: Record<T, string>): [T, string][] {
  return Object.entries(mapa) as [T, string][];
}
