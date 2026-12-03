import { useState } from 'react';
import { api } from '../lib/api';

export default function Login({ onEntrar }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async e => {
    e.preventDefault();
    setErro(''); setEnviando(true);
    try { onEntrar(await api.login(email, senha)); }
    catch (err) { setErro(err.message); setSenha(''); }
    finally { setEnviando(false); }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={enviar} className="card w-full max-w-sm space-y-3">
        <h1 className="text-lg font-semibold">Controle de Insumos · COGRAN</h1>
        <label className="block text-sm">E-mail
          <input className="campo mt-1 w-full" type="email" autoComplete="username" required autoFocus value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm">Senha
          <input className="campo mt-1 w-full" type="password" autoComplete="current-password" required value={senha} onChange={e => setSenha(e.target.value)} />
        </label>
        {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
        <button className="btn w-full" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
      </form>
    </div>
  );
}
