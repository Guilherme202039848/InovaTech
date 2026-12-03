// Perfis e permissões. Importado pelo frontend (para mostrar/esconder telas)
// e pelo servidor (que é quem realmente aplica as regras).
export const PERFIS = ['admin', 'pcp', 'almoxarife', 'gerente'];

export const ROTULO_PERFIL = {
  admin: 'Administrador',
  pcp: 'Analista de PCP',
  almoxarife: 'Almoxarife',
  gerente: 'Gerente industrial'
};

export const PODE = {
  cadastrarInsumo: ['admin', 'pcp'],
  movimentarEstoque: ['admin', 'pcp', 'almoxarife'],
  contarInventario: ['admin', 'pcp', 'almoxarife'],
  apontarLote: ['admin', 'pcp'],
  alterarConfiguracao: ['admin', 'pcp'],
  gerenciarUsuarios: ['admin']
};

export const pode = (perfil, acao) => PODE[acao]?.includes(perfil) ?? false;
