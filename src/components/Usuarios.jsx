import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { PERFIS, ROTULO_PERFIL } from '../lib/perfis';

const NOVO = { nome: '', email: '', perfil: 'almoxarife', senha: '' };

export default function Usuarios({ user }) {
  const [lista, setLista] = useState([]);
  const [f, setF] = useState(null);
  const [msg, setMsg] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(async () => {
    try { setLista(await api.usuarios()); }
    catch (e) { setMsg({ ok: false, texto: e.message }); }
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  const agir = async (fn, ok) => {
    setMsg(null);
    try { await fn(); await carregar(); if (ok) setMsg({ ok: true, texto: ok }); return true; }
    catch (e) { setMsg({ ok: false, texto: e.message }); return false; }
  };

  const criar = async e => {
    e.preventDefault();
    setOcupado(true);
    if (await agir(() => api.criarUsuario(f), 'Usuário criado. Ele precisará trocar a senha no primeiro acesso.')) setF(null);
    setOcupado(false);
  };

  const redefinir = u => {
    const senha = window.prompt(`Nova senha provisória para ${u.nome} (mín. 10 caracteres, letras e números):`);
    if (senha) agir(() => api.redefinirSenha(u.id, senha), `Senha de ${u.nome} redefinida. Ela será trocada no próximo acesso.`);
  };

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Usuários e perfis</h2>
          {!f && <button className="btn" onClick={() => { setF({ ...NOVO }); setMsg(null); }}>Novo usuário</button>}
        </div>
        {msg && <p role={msg.ok ? 'status' : 'alert'} className={`mb-2 text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.texto}</p>}
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Situação</th><th>Último acesso</th><th></th></tr></thead>
            <tbody>
              {lista.map(u => {
                const eu = u.id === user.id;
                return (
                  <tr key={u.id} className={u.ativo ? '' : 'text-slate-400'}>
                    <td>{u.nome}{eu && ' (você)'}</td>
                    <td>{u.email}</td>
                    <td>
                      <select className="campo" aria-label={`Perfil de ${u.nome}`} disabled={eu} value={u.perfil}
                        onChange={e => agir(() => api.salvarUsuario(u.id, { perfil: e.target.value }), 'Perfil atualizado.')}>
                        {PERFIS.map(p => <option key={p} value={p}>{ROTULO_PERFIL[p]}</option>)}
                      </select>
                    </td>
                    <td>{u.ativo ? (u.deveTrocarSenha ? 'Ativo (senha provisória)' : 'Ativo') : 'Inativo'}</td>
                    <td>{u.ultimoLogin ? new Date(u.ultimoLogin).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Nunca'}</td>
                    <td className="whitespace-nowrap">
                      <button className="text-blue-800 hover:underline" onClick={() => redefinir(u)}>Redefinir senha</button>
                      {!eu && <>{' · '}<button className="text-blue-800 hover:underline"
                        onClick={() => agir(() => api.salvarUsuario(u.id, { ativo: !u.ativo }), u.ativo ? 'Usuário desativado.' : 'Usuário reativado.')}>
                        {u.ativo ? 'Desativar' : 'Reativar'}</button></>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {f && (
        <form onSubmit={criar} className="card max-w-xl space-y-3">
          <h2 className="font-semibold">Novo usuário</h2>
          <label className="block text-sm">Nome
            <input className="campo mt-1 w-full" required maxLength={120} value={f.nome} onChange={e => setF({ ...f, nome: e.target.value })} />
          </label>
          <label className="block text-sm">E-mail
            <input className="campo mt-1 w-full" type="email" required maxLength={190} value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
          </label>
          <label className="block text-sm">Perfil
            <select className="campo mt-1 w-full" value={f.perfil} onChange={e => setF({ ...f, perfil: e.target.value })}>
              {PERFIS.map(p => <option key={p} value={p}>{ROTULO_PERFIL[p]}</option>)}
            </select>
          </label>
          <label className="block text-sm">Senha provisória
            <input className="campo mt-1 w-full" type="password" autoComplete="new-password" required minLength={10} value={f.senha} onChange={e => setF({ ...f, senha: e.target.value })} />
            <span className="text-xs text-slate-500">Mínimo de 10 caracteres, com letras e números. O usuário troca no primeiro acesso.</span>
          </label>
          <div className="flex gap-2">
            <button className="btn" disabled={ocupado}>{ocupado ? 'Criando...' : 'Criar usuário'}</button>
            <button type="button" className="rounded px-3 py-1.5 text-sm hover:bg-slate-100" onClick={() => setF(null)}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}
