import { num } from '../lib/motor';

export default function Historico({ movs }) {
  return (
    <div className="card">
      <h2 className="mb-2 font-semibold">Histórico de movimentações e auditoria</h2>
      <div className="overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>Data e hora</th><th>Usuário</th><th>Tipo</th><th>Insumo</th><th>Quantidade</th><th>Motivo</th></tr></thead>
          <tbody>
            {movs.map((m, k) => (
              <tr key={k}>
                <td>{new Date(m.dt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td>{m.user}</td><td>{m.tipo}</td><td>{m.insumo}</td>
                <td className={m.qtd < 0 ? 'text-red-700' : 'text-emerald-700'}>{m.qtd > 0 ? '+' : ''}{num(m.qtd)}</td>
                <td>{m.motivo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
