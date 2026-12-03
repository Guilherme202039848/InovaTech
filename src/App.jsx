import { useCallback, useEffect, useState } from 'react';
import { LayoutDashboard, Calculator, ClipboardCheck, CalendarClock, History, Boxes, ArrowLeftRight, Users, KeyRound, LogOut } from 'lucide-react';
import { api, definirAoPerderSessao } from './lib/api';
import { pode, ROTULO_PERFIL } from './lib/perfis';
import Login from './components/Login';
import TrocarSenha from './components/TrocarSenha';
import Dashboard from './components/Dashboard';
import Simulador from './components/Simulador';
import Inventario from './components/Inventario';
import Compras from './components/Compras';
import Historico from './components/Historico';
import Insumos from './components/Insumos';
import Movimentacao from './components/Movimentacao';
import Usuarios from './components/Usuarios';

const ABAS = [
  ['dash', 'Painel', LayoutDashboard, () => true],
  ['sim', 'Simulador de lote', Calculator, () => true],
  ['inv', 'Inventário', ClipboardCheck, () => true],
  ['compras', 'Compras', CalendarClock, () => true],
  ['mov', 'Movimentação', ArrowLeftRight, u => pode(u.perfil, 'movimentarEstoque')],
  ['insumos', 'Insumos', Boxes, () => true],
  ['hist', 'Histórico', History, () => true],
  ['usuarios', 'Usuários', Users, u => pode(u.perfil, 'gerenciarUsuarios')]
];

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = verificando sessão; null = deslogado
  const [aba, setAba] = useState('dash');
  const [todos, setTodos] = useState([]);
  const [prog, setProg] = useState(null);
  const [erroCarga, setErroCarga] = useState('');
  const [trocando, setTrocando] = useState(false);

  useEffect(() => {
    definirAoPerderSessao(() => setUser(null));
    api.me().then(setUser).catch(() => setUser(null));
  }, []);

  const recarregar = useCallback(async () => {
    try {
      const [i, c] = await Promise.all([api.insumos(), api.config()]);
      setTodos(i); setProg(c); setErroCarga('');
    } catch (e) { setErroCarga(e.message); }
  }, []);

  const pronto = user && !user.deveTrocarSenha;
  useEffect(() => { if (pronto) recarregar(); }, [pronto, recarregar]);

  const sair = async () => {
    await api.logout().catch(() => {});
    setUser(null); setTodos([]); setProg(null); setAba('dash'); setTrocando(false);
  };

  if (user === undefined) return <p className="p-6 text-sm text-slate-500">Carregando...</p>;
  if (!user) return <Login onEntrar={setUser} />;
  if (user.deveTrocarSenha) return <TrocarSenha forcado onConcluir={() => setUser({ ...user, deveTrocarSenha: false })} />;

  const abas = ABAS.filter(a => a[3](user));
  const ins = todos.filter(i => i.ativo);
  const p = { user, ins, todos, prog, recarregar };

  return (
    <div className="min-h-screen">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-lg font-semibold">Controle de Insumos · COGRAN</h1>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-slate-300">{user.nome} · {ROTULO_PERFIL[user.perfil]}</span>
              <button className="flex items-center gap-1 rounded px-2 py-1 hover:bg-slate-800" onClick={() => setTrocando(t => !t)}><KeyRound size={14} />Senha</button>
              <button className="flex items-center gap-1 rounded px-2 py-1 hover:bg-slate-800" onClick={sair}><LogOut size={14} />Sair</button>
            </div>
          </div>
          <nav className="mt-2 flex gap-1 overflow-x-auto">
            {abas.map(([id, nome, Icone]) => (
              <button key={id} onClick={() => { setAba(id); setTrocando(false); }}
                className={`flex items-center gap-2 whitespace-nowrap rounded px-3 py-1.5 text-sm ${aba === id && !trocando ? 'bg-blue-800' : 'hover:bg-slate-800'}`}>
                <Icone size={16} />{nome}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        {trocando ? <TrocarSenha onConcluir={() => setTrocando(false)} onCancelar={() => setTrocando(false)} />
          : erroCarga ? (
            <div className="card space-y-2">
              <p role="alert" className="text-sm text-red-700">{erroCarga}</p>
              <button className="btn" onClick={recarregar}>Tentar novamente</button>
            </div>
          ) : !prog ? <p className="text-sm text-slate-500">Carregando dados...</p>
          : (
            <>
              {aba === 'dash' && <Dashboard {...p} />}
              {aba === 'sim' && <Simulador {...p} />}
              {aba === 'inv' && <Inventario {...p} />}
              {aba === 'compras' && <Compras {...p} />}
              {aba === 'mov' && <Movimentacao {...p} />}
              {aba === 'insumos' && <Insumos {...p} />}
              {aba === 'hist' && <Historico {...p} />}
              {aba === 'usuarios' && <Usuarios {...p} />}
            </>
          )}
      </main>
    </div>
  );
}
