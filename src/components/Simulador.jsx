import { useState } from 'react';
import { api } from '../lib/api';
import { pode } from '../lib/perfis';
import { consumoErp, consumoDin, fator, num } from '../lib/motor';

const hoje = () => {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export default function Simulador({ user, ins, prog, recarregar }) {
  const [lote, setLote] = useState(prog.lote);
  const [data, setData] = useState(hoje());
  const [aves, setAves] = useState(prog.aves);
  const [peso, setPeso] = useState(prog.peso);
  const [ref, setRef] = useState(prog.ref);
  const [msg, setMsg] = useState(null); // { ok, texto }
  const [ocupado, setOcupado] = useState(false);

  const podeApontar = pode(user.perfil, 'apontarLote');
  const podeConfig = pode(user.perfil, 'alterarConfiguracao');
  const valido = lote.trim() && aves > 0 && peso > 0;

  // fn devolve o texto de sucesso.
  const executar = async fn => {
    setOcupado(true); setMsg(null);
    try { const texto = await fn(); await recarregar(); setMsg({ ok: true, texto }); }
    catch (e) { setMsg({ ok: false, texto: e.message }); }
    finally { setOcupado(false); }
  };

  // O ERP baixa pela fórmula fixa; o físico cai pelo consumo dinâmico. O servidor grava tudo ou nada.
  const apontar = () => {
    if (!window.confirm(`Apontar a baixa do lote "${lote}"? A operação altera os saldos e não pode ser desfeita.`)) return;
    executar(async () => {
      const r = await api.apontarLote({ codigo: lote, dataAbate: data, aves, peso });
      return `Lote apontado: ${r.insumosBaixados} insumos baixados.`;
    });
  };

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold">Simulador e apontamento de lote</h2>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">Lote<br /><input className="campo" value={lote} maxLength={60} onChange={e => setLote(e.target.value)} /></label>
        <label className="text-sm">Data do abate<br /><input className="campo" type="date" value={data} onChange={e => setData(e.target.value)} /></label>
        <label className="text-sm">Aves abatidas<br /><input className="campo" type="number" min="1" value={aves} onChange={e => setAves(+e.target.value)} /></label>
        <label className="text-sm">Peso médio (kg)<br /><input className="campo" type="number" step="0.01" min="0.5" value={peso} onChange={e => setPeso(+e.target.value)} /></label>
      </div>
      <div className="flex flex-wrap items-end gap-3 text-sm text-slate-500">
        <p>A fórmula do ERP assume {num(prog.ref, 3)} kg por ave. O consumo dinâmico corrige cada insumo conforme o peso informado.</p>
        {podeConfig && (
          <span className="flex items-end gap-2">
            <label className="text-sm">Peso de referência (kg)<br />
              <input className="campo w-24" type="number" step="0.01" min="0.5" value={ref} onChange={e => setRef(+e.target.value)} />
            </label>
            <button className="btn" disabled={ocupado || !(ref >= 0.5) || ref === prog.ref}
              onClick={() => executar(async () => { await api.salvarConfig(ref); return 'Peso de referência atualizado.'; })}>Salvar referência</button>
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>Insumo</th><th>Consumo ERP</th><th>Consumo dinâmico</th><th>Desvio previsto</th><th>Fator</th></tr></thead>
          <tbody>
            {ins.map(i => {
              const e = consumoErp(i, aves), d = consumoDin(i, aves, peso, prog.ref);
              return (
                <tr key={i.id}>
                  <td>{i.nome}</td><td>{num(e)} {i.un}</td><td>{num(d)} {i.un}</td>
                  <td className={d > e ? 'text-red-700' : ''}>{d > e ? '+' : ''}{num(d - e)} {i.un}{e > 0 ? ` (${num((d / e - 1) * 100, 1)}%)` : ''}</td>
                  <td>{num(fator(i, peso, prog.ref), 3)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.texto}</p>}
      {podeApontar
        ? <button className="btn" disabled={ocupado || !valido || !ins.length} onClick={apontar}>{ocupado ? 'Gravando...' : 'Apontar baixa do lote'}</button>
        : <p className="text-sm text-slate-500">Seu perfil pode simular, mas não apontar lotes.</p>}
    </div>
  );
}
