import type { MembroResponse } from '../../../domain/models/membro';
import { ROTULO_ESTADO_CIVIL, ROTULO_FORMA_ADMISSAO, ROTULO_SEXO } from '../../../domain/models/rotulos';
import { formatarCep, formatarCpf, formatarData, formatarDataUtc, formatarMoeda, formatarTelefone } from '../../../utils/formatters';

export function AbaResumo({ membro: m, verDizimo }: { membro: MembroResponse; verDizimo: boolean }) {
  const e = m.endereco;
  const endereco = e
    ? [[e.logradouro, e.numero].filter(Boolean).join(', '), e.complemento, e.bairro, `${e.cidade}/${e.estado}`, e.cep ? formatarCep(e.cep) : null].filter(Boolean).join(' · ')
    : null;
  return (
    <div className="stack">
      <section className="card card-body">
        <h3 className="titulo-bloco">Dados pessoais</h3>
        <dl className="lista-dados">
          <div><dt>Sexo</dt><dd>{ROTULO_SEXO[m.sexo]}</dd></div>
          <div><dt>Nascimento</dt><dd>{m.dataNascimento ? `${formatarData(m.dataNascimento)}${m.idade != null ? ` (${m.idade} anos)` : ''}` : '—'}</dd></div>
          <div><dt>Estado civil</dt><dd>{m.estadoCivil ? ROTULO_ESTADO_CIVIL[m.estadoCivil] : '—'}</dd></div>
          <div><dt>CPF</dt><dd>{m.cpf ? formatarCpf(m.cpf) : '—'}</dd></div>
          <div><dt>RG</dt><dd>{m.rg || '—'}</dd></div>
          <div><dt>Profissão</dt><dd>{m.profissao || '—'}</dd></div>
          <div><dt>Naturalidade</dt><dd>{m.naturalidade || '—'}</dd></div>
        </dl>
      </section>
      <section className="card card-body">
        <h3 className="titulo-bloco">Contato</h3>
        <dl className="lista-dados">
          <div><dt>Telefone</dt><dd>{m.telefone ? <a href={`tel:${m.telefone.replace(/\D/g, '')}`}>{formatarTelefone(m.telefone)}</a> : '—'}</dd></div>
          <div><dt>E-mail</dt><dd>{m.email ? <a href={`mailto:${m.email}`}>{m.email}</a> : <span className="muted">Sem e-mail (não recebe escalas e recibos)</span>}</dd></div>
          <div style={{ gridColumn: '1 / -1' }}><dt>Endereço</dt><dd>{endereco ?? '—'}</dd></div>
        </dl>
      </section>
      <section className="card card-body">
        <h3 className="titulo-bloco">Vida na igreja</h3>
        <dl className="lista-dados">
          <div><dt>Conversão</dt><dd>{formatarData(m.dataConversao)}</dd></div>
          <div><dt>Batismo</dt><dd>{formatarData(m.dataBatismo)}</dd></div>
          <div><dt>Admissão</dt><dd>{formatarData(m.dataAdmissao)}{m.formaAdmissao ? ` · ${ROTULO_FORMA_ADMISSAO[m.formaAdmissao]}` : ''}</dd></div>
          <div><dt>Igreja de origem</dt><dd>{m.igrejaOrigem || '—'}</dd></div>
          <div><dt>Cargo</dt><dd>{m.cargoNome ?? '—'}</dd></div>
          <div><dt>Dizimista</dt><dd>{m.dizimista ? `Sim${verDizimo && m.valorReferenciaDizimo ? ` · referência ${formatarMoeda(m.valorReferenciaDizimo)}` : ''}` : 'Não'}</dd></div>
          <div><dt>Cadastrado em</dt><dd>{formatarDataUtc(m.dataCriacao)}</dd></div>
        </dl>
      </section>
      {m.observacoes && (
        <section className="card card-body">
          <h3 className="titulo-bloco">Observações</h3>
          <p className="texto-livre">{m.observacoes}</p>
        </section>
      )}
    </div>
  );
}
