import { useState } from 'react';
import { api } from '../lib/api';

// forcado = primeiro acesso ou senha redefinida pelo administrador (não dá para ignorar).
export default function TrocarSenha({ forcado, onConcluir, onCancelar }) {
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [conf, setConf] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async e => {
    e.preventDefault();
    setErro('');
    if (nova !== conf) return setErro('A confirmação não confere com a nova senha.');
    setEnviando(true);
    try { await api.trocarSenha(atual, nova); onConcluir(); }
    catch (err) { setErro(err.message); }
    finally { setEnviando(false); }
  };

  const form = (
    <form onSubmit={enviar} className="card w-full max-w-sm space-y-3">
      <h2 className="font-semibold">{forcado ? 'Defina uma nova senha' : 'Alterar senha'}</h2>
      {forcado && <p className="text-sm text-slate-500">Por segurança, troque a senha provisória antes de continuar.</p>}
      <label className="block text-sm">Senha atual
        <input className="campo mt-1 w-full" type="password" autoComplete="current-password" required value={atual} onChange={e => setAtual(e.target.value)} />
      </label>
      <label className="block text-sm">Nova senha
        <input className="campo mt-1 w-full" type="password" autoComplete="new-password" required minLength={10} value={nova} onChange={e => setNova(e.target.value)} />
        <span className="text-xs text-slate-500">Mínimo de 10 caracteres, com letras e números.</span>
      </label>
      <label className="block text-sm">Confirmar nova senha
        <input className="campo mt-1 w-full" type="password" autoComplete="new-password" required value={conf} onChange={e => setConf(e.target.value)} />
      </label>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      <div className="flex gap-2">
        <button className="btn" disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar senha'}</button>
        {!forcado && <button type="button" className="rounded px-3 py-1.5 text-sm hover:bg-slate-100" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
  return forcado ? <div className="flex min-h-screen items-center justify-center p-4">{form}</div> : form;
}
