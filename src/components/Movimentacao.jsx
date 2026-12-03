import { useState } from 'react';
import { api } from '../lib/api';
import { num } from '../lib/motor';

// Entrada (ex.: recebimento de NF) e saída manual (ex.: uso fora de lote). Afetam ERP e físico por igual.
export default function Movimentacao({ ins, recarregar }) {
  const [tipo, setTipo] = useState('ENTRADA');
  const [insumoId, setInsumoId] = useState('');
  const [qtd, setQtd] = useState('');
  const [motivo, setMotivo] = useState('');
  const [msg, setMsg] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const sel = ins.find(i => String(i.id) === insumoId);

  const enviar = async e => {
    e.preventDefault();
    setOcupado(true); setMsg(null);
    try {
      const r = await api.movimentar({ tipo, insumoId: +insumoId, quantidade: +qtd, motivo });
      await recarregar();
      setMsg({ ok: true, texto: `Registrado. Novo saldo: ERP ${num(r.erp, 3)}, físico ${num(r.fisico, 3)}.` });
      setQtd(''); setMotivo('');
    } catch (err) { setMsg({ ok: false, texto: err.message }); }
    finally { setOcupado(false); }
  };

  return (
    <form onSubmit={enviar} className="card max-w-xl space-y-3">
      <h2 className="font-semibold">Entrada e saída de estoque</h2>
      <div className="flex gap-4 text-sm">
        {[['ENTRADA', 'Entrada'], ['SAIDA_MANUAL', 'Saída manual']].map(([v, r]) => (
          <label key={v} className="flex items-center gap-1"><input type="radio" name="tipo" checked={tipo === v} onChange={() => setTipo(v)} />{r}</label>
        ))}
      </div>
      <label className="block text-sm">Insumo
        <select className="campo mt-1 w-full" required value={insumoId} onChange={e => setInsumoId(e.target.value)}>
          <option value="">Selecione</option>
          {ins.map(i => <option key={i.id} value={i.id}>{i.codigo} · {i.nome}</option>)}
        </select>
      </label>
      {sel && <p className="text-xs text-slate-500">Saldo atual: ERP {num(sel.erp, 3)} {sel.un} · físico {num(sel.fisico, 3)} {sel.un}</p>}
      <label className="block text-sm">Quantidade{sel ? ` (${sel.un})` : ''}
        <input className="campo mt-1 w-full" type="number" min="0" step="any" required value={qtd} onChange={e => setQtd(e.target.value)} />
      </label>
      <label className="block text-sm">Motivo / documento
        <input className="campo mt-1 w-full" required maxLength={500} placeholder="Ex.: NF 18452" value={motivo} onChange={e => setMotivo(e.target.value)} />
      </label>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.texto}</p>}
      <button className="btn" disabled={ocupado || !insumoId || !(+qtd > 0) || !motivo.trim()}>{ocupado ? 'Gravando...' : 'Registrar'}</button>
    </form>
  );
}
