import { useState } from 'react';
import { num } from '../lib/motor';

const MOTIVOS = ['Variação de peso do lote', 'Avaria na linha', 'Erro de apontamento', 'Perda ou validade', 'Outro'];

export default function Inventario({ ins, setIns, registrar }) {
  const [c, setC] = useState({}); // { [id]: { q, motivo } }
  const set = (id, campo, v) => setC(x => ({ ...x, [id]: { ...x[id], [campo]: v } }));

  const confirmar = (i, q, dif) => {
    setIns(ins.map(x => (x.id === i.id ? { ...x, erp: q, fisico: q } : x)));
    registrar({ tipo: 'Ajuste Inventário', insumo: i.nome, qtd: dif, motivo: dif ? c[i.id].motivo : 'Sem divergência' });
    setC(x => ({ ...x, [i.id]: {} }));
  };

  return (
    <div className="card">
      <h2 className="mb-2 font-semibold">Conferência física quinzenal</h2>
      <div className="overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>Insumo</th><th>Sistema</th><th>Contagem</th><th>Divergência</th><th>Motivo</th><th></th></tr></thead>
          <tbody>
            {ins.map(i => {
              const v = c[i.id] || {};
              const q = v.q === undefined || v.q === '' ? null : +v.q;
              const dif = q === null ? 0 : q - i.erp;
              return (
                <tr key={i.id}>
                  <td>{i.nome}</td>
                  <td>{num(i.erp)} {i.un}</td>
                  <td><input className="campo w-28" type="number" min="0" value={v.q ?? ''} onChange={e => set(i.id, 'q', e.target.value)} /></td>
                  <td className={dif < 0 ? 'text-red-700' : ''}>{q === null ? '-' : `${dif > 0 ? '+' : ''}${num(dif)}`}</td>
                  <td>
                    {dif !== 0 && (
                      <select className="campo" value={v.motivo || ''} onChange={e => set(i.id, 'motivo', e.target.value)}>
                        <option value="">Selecione o motivo</option>
                        {MOTIVOS.map(m => <option key={m}>{m}</option>)}
                      </select>
                    )}
                  </td>
                  <td><button className="btn" disabled={q === null || (dif !== 0 && !v.motivo)} onClick={() => confirmar(i, q, dif)}>Confirmar</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
