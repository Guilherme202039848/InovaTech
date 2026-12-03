import { useState } from 'react';
import { consumoErp, consumoDin, fator, PESO_REF, num } from '../lib/motor';

export default function Simulador({ ins, setIns, registrar, setProg, prog }) {
  const [lote, setLote] = useState(prog.lote);
  const [aves, setAves] = useState(prog.aves);
  const [peso, setPeso] = useState(prog.peso);

  // Aponta o lote: o ERP baixa pela fórmula fixa; o físico cai pelo consumo dinâmico.
  const apontar = () => {
    setIns(ins.map(i => ({
      ...i,
      erp: Math.round(i.erp - consumoErp(i, aves)),
      fisico: Math.round(i.fisico - consumoDin(i, aves, peso))
    })));
    ins.forEach(i => registrar({ tipo: 'Baixa Lote', insumo: i.nome, qtd: -Math.round(consumoDin(i, aves, peso)), motivo: lote }));
    setProg({ lote, aves, peso });
  };

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold">Simulador e apontamento de lote</h2>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">Lote<br /><input className="campo" value={lote} onChange={e => setLote(e.target.value)} /></label>
        <label className="text-sm">Aves abatidas<br /><input className="campo" type="number" value={aves} onChange={e => setAves(+e.target.value)} /></label>
        <label className="text-sm">Peso médio (kg)<br /><input className="campo" type="number" step="0.01" value={peso} onChange={e => setPeso(+e.target.value)} /></label>
      </div>
      <p className="text-sm text-slate-500">A fórmula do ERP assume {PESO_REF} kg por ave. O consumo dinâmico corrige cada insumo conforme o peso informado.</p>
      <div className="overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>Insumo</th><th>Consumo ERP</th><th>Consumo dinâmico</th><th>Desvio previsto</th><th>Fator</th></tr></thead>
          <tbody>
            {ins.map(i => {
              const e = consumoErp(i, aves), d = consumoDin(i, aves, peso);
              return (
                <tr key={i.id}>
                  <td>{i.nome}</td><td>{num(e)} {i.un}</td><td>{num(d)} {i.un}</td>
                  <td className={d > e ? 'text-red-700' : ''}>{d > e ? '+' : ''}{num(d - e)} {i.un} ({num((d / e - 1) * 100, 1)}%)</td>
                  <td>{num(fator(i, peso), 3)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button className="btn" onClick={apontar}>Apontar baixa do lote</button>
    </div>
  );
}
