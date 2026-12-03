import { useState } from 'react';
import { api } from '../lib/api';
import { pode } from '../lib/perfis';
import { num } from '../lib/motor';

const MOTIVOS = ['Variação de peso do lote', 'Avaria na linha', 'Erro de apontamento', 'Perda ou validade', 'Outro'];

export default function Inventario({ user, ins, recarregar }) {
  const [c, setC] = useState({}); // { [id]: { q, motivo } }
  const [ocupado, setOcupado] = useState(null);
  const [msg, setMsg] = useState(null);
  const podeContar = pode(user.perfil, 'contarInventario');
  const set = (id, campo, v) => setC(x => ({ ...x, [id]: { ...x[id], [campo]: v } }));

  const confirmar = async (i, q, dif) => {
    setOcupado(i.id); setMsg(null);
    try {
      await api.inventario({ insumoId: i.id, qtdFisica: q, motivo: dif ? c[i.id].motivo : undefined });
      setC(x => ({ ...x, [i.id]: {} }));
      await recarregar();
      setMsg({ ok: true, texto: `Contagem de "${i.nome}" registrada.` });
    } catch (e) { setMsg({ ok: false, texto: e.message }); }
    finally { setOcupado(null); }
  };

  return (
    <div className="card">
      <h2 className="mb-2 font-semibold">Conferência física quinzenal</h2>
      {!podeContar && <p className="mb-2 text-sm text-slate-500">Seu perfil pode consultar, mas não registrar contagens.</p>}
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`mb-2 text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.texto}</p>}
      <div className="overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>Insumo</th><th>Sistema</th><th>Contagem</th><th>Divergência</th><th>Motivo</th><th></th></tr></thead>
          <tbody>
            {ins.map(i => {
              const v = c[i.id] || {};
              const q = v.q === undefined || v.q === '' ? null : +v.q;
              const dif = q === null ? 0 : Math.round((q - i.erp) * 1000) / 1000;
              return (
                <tr key={i.id}>
                  <td>{i.nome}</td>
                  <td>{num(i.erp, 3)} {i.un}</td>
                  <td><input className="campo w-28" type="number" min="0" step="any" disabled={!podeContar} value={v.q ?? ''} onChange={e => set(i.id, 'q', e.target.value)} /></td>
                  <td className={dif < 0 ? 'text-red-700' : ''}>{q === null ? '-' : `${dif > 0 ? '+' : ''}${num(dif, 3)}`}</td>
                  <td>
                    {dif !== 0 && (
                      <select className="campo" value={v.motivo || ''} onChange={e => set(i.id, 'motivo', e.target.value)}>
                        <option value="">Selecione o motivo</option>
                        {MOTIVOS.map(m => <option key={m}>{m}</option>)}
                      </select>
                    )}
                  </td>
                  <td><button className="btn" disabled={!podeContar || ocupado !== null || q === null || q < 0 || (dif !== 0 && !v.motivo)} onClick={() => confirmar(i, q, dif)}>{ocupado === i.id ? 'Gravando...' : 'Confirmar'}</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
