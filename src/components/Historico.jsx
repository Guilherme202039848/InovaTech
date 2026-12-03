import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { num } from '../lib/motor';

const TIPOS = {
  CADASTRO_INICIAL: 'Cadastro inicial',
  ENTRADA: 'Entrada',
  SAIDA_MANUAL: 'Saída manual',
  BAIXA_LOTE: 'Baixa de lote',
  AJUSTE_INVENTARIO: 'Ajuste de inventário'
};
const SINAL = n => `${n > 0 ? '+' : ''}${num(n, 3)}`;
const COR_N = n => (n < 0 ? 'text-red-700' : n > 0 ? 'text-emerald-700' : '');
const POR_PAGINA = 50;

export default function Historico({ todos }) {
  const [itens, setItens] = useState([]);
  const [mais, setMais] = useState(false);
  const [insumoId, setInsumoId] = useState('');
  const [tipo, setTipo] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);

  const buscar = useCallback(async (inicio = 0) => {
    setCarregando(true); setErro('');
    try {
      const r = await api.movimentacoes({ insumoId, tipo, limite: POR_PAGINA, inicio });
      setItens(x => (inicio ? [...x, ...r.itens] : r.itens));
      setMais(r.mais);
    } catch (e) { setErro(e.message); }
    finally { setCarregando(false); }
  }, [insumoId, tipo]);

  useEffect(() => { buscar(0); }, [buscar]);

  return (
    <div className="card">
      <h2 className="mb-2 font-semibold">Histórico de movimentações e auditoria</h2>
      <div className="mb-3 flex flex-wrap gap-2">
        <select className="campo" aria-label="Filtrar por insumo" value={insumoId} onChange={e => setInsumoId(e.target.value)}>
          <option value="">Todos os insumos</option>
          {todos.map(i => <option key={i.id} value={i.id}>{i.nome}{i.ativo ? '' : ' (inativo)'}</option>)}
        </select>
        <select className="campo" aria-label="Filtrar por tipo" value={tipo} onChange={e => setTipo(e.target.value)}>
          <option value="">Todos os tipos</option>
          {Object.entries(TIPOS).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
        </select>
      </div>
      {erro && <p role="alert" className="mb-2 text-sm text-red-700">{erro}</p>}
      <div className="overflow-x-auto">
        <table className="tbl">
          <thead><tr><th>Data e hora</th><th>Usuário</th><th>Tipo</th><th>Insumo</th><th>Δ ERP</th><th>Δ Físico</th><th>Saldo físico</th><th>Motivo</th></tr></thead>
          <tbody>
            {itens.map(m => (
              <tr key={m.id}>
                <td className="whitespace-nowrap">{new Date(m.dt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td>{m.user}</td>
                <td>{TIPOS[m.tipo]}</td>
                <td>{m.insumo}</td>
                <td className={COR_N(m.deltaErp)}>{SINAL(m.deltaErp)}</td>
                <td className={COR_N(m.deltaFisico)}>{SINAL(m.deltaFisico)} {m.un}</td>
                <td>{num(m.fisicoDepois, 3)}</td>
                <td>{m.motivo}</td>
              </tr>
            ))}
            {!itens.length && !carregando && <tr><td colSpan={8} className="text-slate-500">Nenhuma movimentação encontrada.</td></tr>}
          </tbody>
        </table>
      </div>
      {mais && <button className="btn mt-3" disabled={carregando} onClick={() => buscar(itens.length)}>{carregando ? 'Carregando...' : 'Carregar mais'}</button>}
    </div>
  );
}
