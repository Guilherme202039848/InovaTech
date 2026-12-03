// Motor de cálculo dinâmico: corrige a fórmula fixa do ERP pelo peso médio das aves.
// Sem dependência de tela: é usado tanto pelo frontend quanto pelo servidor (server/routes/lotes.js).
export const PESO_REF = 2.6;      // kg, padrão do peso médio embutido na fórmula do ERP (configurável no banco)
export const DIAS_QUINZENA = 15;

// `ref` é o peso de referência vigente (tabela configuracoes); `p.ref` quando se passa o programa.
export const fator = (i, peso, ref = PESO_REF) => 1 + i.elast * (peso / ref - 1);
export const consumoErp = (i, aves) => aves * i.porAve;
export const consumoDin = (i, aves, peso, ref = PESO_REF) => consumoErp(i, aves) * fator(i, peso, ref);
const diario = (i, p) => consumoDin(i, p.aves, p.peso, p.ref);

// Cobertura em dias, supondo um lote igual ao programado por dia. Infinity = insumo sem consumo.
export const cobertura = (i, p) => {
  const d = diario(i, p);
  return d > 0 ? i.fisico / d : Infinity;
};
export const status = (i, p) => {
  const c = cobertura(i, p);
  if (c < i.lead || i.fisico < (i.minimo || 0)) return 'critico';
  return c < i.lead + 5 ? 'atencao' : 'ok';
};
export const pontoPedido = (i, p) => Math.ceil(diario(i, p) * (i.lead + 2));
export const qtdSugerida = (i, p) => Math.max(0, Math.ceil(diario(i, p) * 30 - i.fisico));
export const dataCompra = (i, p) => {
  const c = cobertura(i, p);
  if (!Number.isFinite(c)) return null;
  const d = new Date();
  d.setDate(d.getDate() + Math.max(0, Math.floor(c - i.lead)));
  return d;
};

export const kpis = (ins, p) => {
  const valor = ins.reduce((s, i) => s + i.fisico * i.custo, 0);
  const valorErp = ins.reduce((s, i) => s + i.erp * i.custo, 0);
  const dif = ins.reduce((s, i) => s + Math.abs(i.erp - i.fisico) * i.custo, 0);
  const anual = ins.reduce((s, i) => s + diario(i, p) * 365 * i.custo, 0);
  return {
    valor,
    acuracia: valorErp > 0 ? Math.max(0, 100 * (1 - dif / valorErp)) : 100,
    criticos: ins.filter(i => status(i, p) === 'critico').length,
    giro: valor > 0 ? anual / valor : 0
  };
};

export const num = (n, d = 0) => n.toLocaleString('pt-BR', { maximumFractionDigits: d });
export const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const COR = { ok: 'bg-emerald-100 text-emerald-800', atencao: 'bg-amber-100 text-amber-800', critico: 'bg-red-100 text-red-800' };
export const ROT = { ok: 'Em dia', atencao: 'Atenção', critico: 'Crítico' };
