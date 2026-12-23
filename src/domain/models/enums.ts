// Enums da API (trafegam como string). Os rótulos em português ficam em ./rotulos.ts.

export type Perfil = 'SuperAdmin' | 'Administrador' | 'Secretaria' | 'Tesouraria' | 'Lider';
/** Perfis que um administrador pode atribuir dentro da igreja. */
export const PERFIS_DA_IGREJA: Perfil[] = ['Administrador', 'Secretaria', 'Tesouraria', 'Lider'];

export type Sexo = 'Masculino' | 'Feminino';
export type EstadoCivil = 'Solteiro' | 'Casado' | 'Divorciado' | 'Viuvo' | 'UniaoEstavel';
export type SituacaoMembro = 'Membro' | 'Congregado' | 'Visitante';
export type StatusMembro = 'Ativo' | 'Inativo' | 'EmDisciplina' | 'Transferido' | 'Falecido' | 'Desligado';
export type FormaAdmissao = 'Batismo' | 'Transferencia' | 'Aclamacao' | 'ProfissaoDeFe' | 'Reconciliacao';
export type Parentesco = 'Conjuge' | 'Filho' | 'Responsavel' | 'Irmao' | 'Outro';
export type TipoEventoMembro =
  | 'Cadastro' | 'Admissao' | 'Batismo' | 'MudancaStatus' | 'MudancaSituacao'
  | 'TransferenciaCongregacao' | 'Cargo' | 'EntradaMinisterio' | 'SaidaMinisterio' | 'Observacao';

export type TipoContribuicao = 'Dizimo' | 'Oferta' | 'Missoes' | 'Campanha' | 'Voto' | 'Outro';
export type FormaPagamento = 'Dinheiro' | 'Pix' | 'CartaoDebito' | 'CartaoCredito' | 'Transferencia' | 'Cheque' | 'Boleto';
export type StatusContribuicao = 'Confirmada' | 'Estornada';

export type TipoLocal = 'Templo' | 'Salao' | 'Sala' | 'Externo' | 'Online';
export type StatusCulto = 'Agendado' | 'Realizado' | 'Cancelado';
export type DiaSemana = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export type StatusEscala = 'Rascunho' | 'Publicada';
export type StatusConfirmacao = 'Pendente' | 'Confirmado' | 'Recusado';

export type OrdenacaoMusicas = 'Titulo' | 'MaisTocadas' | 'HaMaisTempoSemTocar';

export type CategoriaEmail =
  | 'Convite' | 'RecuperacaoSenha' | 'Escala' | 'LembreteEscala' | 'Aniversario' | 'ReciboContribuicao' | 'Comunicado';
export type DestinoComunicado = 'TodaIgreja' | 'Congregacao' | 'Ministerio' | 'ClasseEbd';
