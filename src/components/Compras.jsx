import { cobertura, pontoPedido, qtdSugerida, dataCompra, status, num, COR, ROT } from '../lib/motor';

export default function Compras({ ins, prog }) {
  return (
    <div className="card">
      <h2 className="mb-2 font-semibold">Cobertura e cronograma de compras</h2>
      <div className="overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>Insumo</th><th>Fornecedor</th><th>Cobertura</th><th>Ponto de pedido</th><th>Comprar até</th><th>Qtd. sugerida (30 dias)</th><th>Situação</th></tr></thead>
          <tbody>
            {ins.map(i => {
              const c = cobertura(i, prog), s = status(i, prog), d = dataCompra(i, prog);
              return (
                <tr key={i.id}>
                  <td>{i.nome}</td>
                  <td>{i.fornecedor || '-'}</td>
                  <td>
                    <div className="h-2 w-28 rounded bg-slate-200"><div className="h-2 rounded bg-blue-900" style={{ width: `${Math.min(c / 30, 1) * 100}%` }} /></div>
                    <span className="text-xs text-slate-500">{Number.isFinite(c) ? `${num(c, 1)} dias` : 'Sem consumo'}</span>
                  </td>
                  <td>{num(pontoPedido(i, prog))} {i.un}</td>
                  <td>{c < i.lead ? 'Comprar já' : d ? d.toLocaleDateString('pt-BR') : '-'}</td>
                  <td>{num(qtdSugerida(i, prog))} {i.un}</td>
                  <td><span className={`tag ${COR[s]}`}>{ROT[s]}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
