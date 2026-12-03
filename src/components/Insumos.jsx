import { useState } from 'react';
import { api } from '../lib/api';
import { pode } from '../lib/perfis';
import { num, brl } from '../lib/motor';

const VAZIO = { codigo: '', nome: '', descricao: '', unidade: 'un', custo: '', porAve: '', elast: '0', lead: '', minimo: '0', fornecedor: '', saldoErp: '', saldoFisico: '' };

function Campo({ rotulo, dica, ...props }) {
  return (
    <label className="block text-sm">{rotulo}
      <input className="campo mt-1 w-full" {...props} />
      {dica && <span className="text-xs text-slate-500">{dica}</span>}
    </label>
  );
}

export default function Insumos({ user, todos, recarregar }) {
  const [f, setF] = useState(null); // null = fechado; { id?, ... } = formulário aberto
  const [msg, setMsg] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const edita = pode(user.perfil, 'cadastrarInsumo');
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));

  const abrirEdicao = i => setF({
    id: i.id, codigo: i.codigo, nome: i.nome, descricao: i.descricao, unidade: i.un, custo: i.custo, porAve: i.porAve,
    elast: i.elast, lead: i.lead, minimo: i.minimo, fornecedor: i.fornecedor
  });

  const salvar = async e => {
    e.preventDefault();
    setOcupado(true); setMsg(null);
    const d = { ...f };
    try {
      if (f.id) await api.salvarInsumo(f.id, d);
      else await api.criarInsumo(d);
      await recarregar();
      setMsg({ ok: true, texto: f.id ? 'Insumo atualizado.' : 'Insumo cadastrado.' });
      setF(null);
    } catch (err) { setMsg({ ok: false, texto: err.message }); }
    finally { setOcupado(false); }
  };

  const alternar = async i => {
    setMsg(null);
    try { await api.ativarInsumo(i.id, !i.ativo); await recarregar(); }
    catch (err) { setMsg({ ok: false, texto: err.message }); }
  };

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Cadastro de insumos</h2>
          {edita && !f && <button className="btn" onClick={() => { setF({ ...VAZIO }); setMsg(null); }}>Novo insumo</button>}
        </div>
        {msg && <p role={msg.ok ? 'status' : 'alert'} className={`mb-2 text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.texto}</p>}
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>Código</th><th>Nome</th><th>Un.</th><th>Custo</th><th>Consumo/ave</th><th>Elasticidade</th><th>Prazo</th><th>Mínimo</th><th>Saldo ERP</th><th>Saldo físico</th><th></th></tr></thead>
            <tbody>
              {todos.map(i => (
                <tr key={i.id} className={i.ativo ? '' : 'text-slate-400'}>
                  <td>{i.codigo}</td>
                  <td>{i.nome}{!i.ativo && ' (inativo)'}</td>
                  <td>{i.un}</td><td>{brl(i.custo)}</td><td>{num(i.porAve, 6)}</td><td>{num(i.elast, 3)}</td>
                  <td>{i.lead} d</td><td>{num(i.minimo, 3)}</td><td>{num(i.erp, 3)}</td><td>{num(i.fisico, 3)}</td>
                  <td className="whitespace-nowrap">
                    {edita && <>
                      <button className="text-blue-800 hover:underline" onClick={() => abrirEdicao(i)}>Editar</button>{' · '}
                      <button className="text-blue-800 hover:underline" onClick={() => alternar(i)}>{i.ativo ? 'Inativar' : 'Reativar'}</button>
                    </>}
                  </td>
                </tr>
              ))}
              {!todos.length && <tr><td colSpan={11} className="text-slate-500">Nenhum insumo cadastrado.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {f && (
        <form onSubmit={salvar} className="card space-y-3">
          <h2 className="font-semibold">{f.id ? `Editar ${f.codigo}` : 'Novo insumo'}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Campo rotulo="Código" required maxLength={40} disabled={!!f.id} value={f.codigo} onChange={e => set('codigo', e.target.value)} />
            <Campo rotulo="Nome" required maxLength={160} value={f.nome} onChange={e => set('nome', e.target.value)} />
            <Campo rotulo="Unidade" required maxLength={20} value={f.unidade} onChange={e => set('unidade', e.target.value)} />
            <Campo rotulo="Custo unitário (R$)" type="number" min="0" step="any" required value={f.custo} onChange={e => set('custo', e.target.value)} />
            <Campo rotulo="Consumo por ave" type="number" min="0" step="any" required value={f.porAve} onChange={e => set('porAve', e.target.value)} dica="Na fórmula fixa do ERP" />
            <Campo rotulo="Elasticidade ao peso (0 a 1)" type="number" min="0" max="1" step="0.001" required value={f.elast} onChange={e => set('elast', e.target.value)} dica="0 = não varia com o peso; 1 = proporcional" />
            <Campo rotulo="Prazo de reposição (dias)" type="number" min="0" step="1" required value={f.lead} onChange={e => set('lead', e.target.value)} />
            <Campo rotulo="Estoque mínimo" type="number" min="0" step="any" value={f.minimo} onChange={e => set('minimo', e.target.value)} />
            <Campo rotulo="Fornecedor" maxLength={160} value={f.fornecedor} onChange={e => set('fornecedor', e.target.value)} />
            {!f.id && <>
              <Campo rotulo="Saldo ERP inicial" type="number" min="0" step="any" value={f.saldoErp} onChange={e => set('saldoErp', e.target.value)} />
              <Campo rotulo="Saldo físico inicial" type="number" min="0" step="any" value={f.saldoFisico} onChange={e => set('saldoFisico', e.target.value)} dica="Vazio = igual ao saldo ERP" />
            </>}
          </div>
          <Campo rotulo="Descrição" maxLength={500} value={f.descricao} onChange={e => set('descricao', e.target.value)} />
          {f.id && <p className="text-xs text-slate-500">Os saldos só mudam por movimentação, lote ou inventário, para manter a auditoria.</p>}
          <div className="flex gap-2">
            <button className="btn" disabled={ocupado}>{ocupado ? 'Salvando...' : 'Salvar'}</button>
            <button type="button" className="rounded px-3 py-1.5 text-sm hover:bg-slate-100" onClick={() => setF(null)}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}
