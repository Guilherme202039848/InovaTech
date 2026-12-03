// Cliente da API REST. Sessão por cookie httpOnly: o frontend nunca vê token nem senha guardada.
let aoPerderSessao = () => {};
export const definirAoPerderSessao = fn => { aoPerderSessao = fn; };

async function req(metodo, url, corpo) {
  let r;
  try {
    r = await fetch(`/api${url}`, {
      method: metodo,
      credentials: 'same-origin',
      headers: corpo !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined
    });
  } catch {
    throw Object.assign(new Error('Não foi possível conectar ao servidor.'), { status: 0 });
  }
  const dados = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) {
    if (r.status === 401 && dados?.codigo === 'NAO_AUTENTICADO') aoPerderSessao();
    throw Object.assign(new Error(dados?.erro || 'Erro inesperado.'), { status: r.status, codigo: dados?.codigo });
  }
  return dados;
}

const qs = o => {
  const s = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null)).toString();
  return s ? `?${s}` : '';
};

export const api = {
  me: () => req('GET', '/auth/me'),
  login: (email, senha) => req('POST', '/auth/login', { email, senha }),
  logout: () => req('POST', '/auth/logout', {}),
  trocarSenha: (senhaAtual, novaSenha) => req('POST', '/auth/trocar-senha', { senhaAtual, novaSenha }),

  insumos: () => req('GET', '/insumos?todos=1'),
  criarInsumo: d => req('POST', '/insumos', d),
  salvarInsumo: (id, d) => req('PUT', `/insumos/${id}`, d),
  ativarInsumo: (id, ativo) => req('PATCH', `/insumos/${id}/ativo`, { ativo }),

  config: () => req('GET', '/configuracoes'),
  salvarConfig: ref => req('PUT', '/configuracoes', { ref }),

  movimentar: d => req('POST', '/movimentacoes', d),
  movimentacoes: filtros => req('GET', `/movimentacoes${qs(filtros)}`),
  inventario: d => req('POST', '/inventarios', d),
  apontarLote: d => req('POST', '/lotes', d),

  usuarios: () => req('GET', '/usuarios'),
  criarUsuario: d => req('POST', '/usuarios', d),
  salvarUsuario: (id, d) => req('PATCH', `/usuarios/${id}`, d),
  redefinirSenha: (id, senha) => req('POST', `/usuarios/${id}/redefinir-senha`, { senha })
};
