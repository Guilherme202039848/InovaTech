// Motor de cálculo dinâmico: corrige a fórmula fixa do ERP pelo peso médio das aves.
export const PESO_REF = 2.6;      // kg, peso médio embutido na fórmula do ERP
export const DIAS_QUINZENA = 15;

export const fator = (i, peso) => 1 + i.elast * (peso / PESO_REF - 1);
export const consumoErp = (i, aves) => aves * i.porAve;
export const consumoDin = (i, aves, peso) => consumoErp(i, aves) * fator(i, peso);

// Cobertura em dias, supondo um lote igual ao programado por dia.
export const cobertura = (i, p) => i.fisico / consumoDin(i, p.aves, p.peso);
export const status = (i, p) => {
  const c = cobertura(i, p);
  return c < i.lead ? 'critico' : c < i.lead + 5 ? 'atencao' : 'ok';
};
export const pontoPedido = (i, p) => Math.ceil(consumoDin(i, p.aves, p.peso) * (i.lead + 2));
export const qtdSugerida = (i, p) => Math.max(0, Math.ceil(consumoDin(i, p.aves, p.peso) * 30 - i.fisico));
export const dataCompra = (i, p) => {
  const d = new Date();
  d.setDate(d.getDate() + Math.max(0, Math.floor(cobertura(i, p) - i.lead)));
  return d;
};

export const kpis = (ins, p) => {
  const valor = ins.reduce((s, i) => s + i.fisico * i.custo, 0);
  const valorErp = ins.reduce((s, i) => s + i.erp * i.custo, 0);
  const dif = ins.reduce((s, i) => s + Math.abs(i.erp - i.fisico) * i.custo, 0);
  const anual = ins.reduce((s, i) => s + consumoDin(i, p.aves, p.peso) * 365 * i.custo, 0);
  return {
    valor,
    acuracia: 100 * (1 - dif / valorErp),
    criticos: ins.filter(i => status(i, p) === 'critico').length,
    giro: anual / valor
  };
};

export const num = (n, d = 0) => n.toLocaleString('pt-BR', { maximumFractionDigits: d });
export const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const COR = { ok: 'bg-emerald-100 text-emerald-800', atencao: 'bg-amber-100 text-amber-800', critico: 'bg-red-100 text-red-800' };
export const ROT = { ok: 'Em dia', atencao: 'Atenção', critico: 'Crítico' };
