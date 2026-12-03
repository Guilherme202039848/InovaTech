import { useState } from 'react';
import { LayoutDashboard, Calculator, ClipboardCheck, CalendarClock, History } from 'lucide-react';
import { INSUMOS, MOVS, PROG } from './data/mock';
import Dashboard from './components/Dashboard';
import Simulador from './components/Simulador';
import Inventario from './components/Inventario';
import Compras from './components/Compras';
import Historico from './components/Historico';

const ABAS = [
  ['dash', 'Painel', LayoutDashboard],
  ['sim', 'Simulador de lote', Calculator],
  ['inv', 'Inventário', ClipboardCheck],
  ['compras', 'Compras', CalendarClock],
  ['hist', 'Histórico', History]
];

export default function App() {
  const [aba, setAba] = useState('dash');
  const [ins, setIns] = useState(INSUMOS);
  const [movs, setMovs] = useState(MOVS);
  const [prog, setProg] = useState(PROG);
  const registrar = m => setMovs(x => [{ dt: new Date().toISOString(), user: 'pcp.analista', ...m }, ...x]);
  const p = { ins, setIns, movs, registrar, prog, setProg };

  return (
    <div className="min-h-screen">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <h1 className="text-lg font-semibold">Controle de Insumos · COGRAN</h1>
          <nav className="mt-2 flex gap-1 overflow-x-auto">
            {ABAS.map(([id, nome, Icone]) => (
              <button key={id} onClick={() => setAba(id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded px-3 py-1.5 text-sm ${aba === id ? 'bg-blue-800' : 'hover:bg-slate-800'}`}>
                <Icone size={16} />{nome}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        {aba === 'dash' && <Dashboard {...p} />}
        {aba === 'sim' && <Simulador {...p} />}
        {aba === 'inv' && <Inventario {...p} />}
        {aba === 'compras' && <Compras {...p} />}
        {aba === 'hist' && <Historico {...p} />}
      </main>
    </div>
  );
}
