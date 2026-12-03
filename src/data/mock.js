// Dados simulados da operação. Troque por chamadas à API REST (ver docs/ARCHITECTURE.md).
// porAve: consumo por ave na fórmula fixa do ERP | elast: sensibilidade do consumo ao peso médio (0 a 1)
// erp: saldo no sistema | fisico: última contagem | lead: prazo de reposição (dias)
export const PROG = { lote: 'Lote #402', aves: 45000, peso: 2.85 };

export const INSUMOS = [
  { id: 'INS-001', nome: 'Saco termoencolhível', un: 'un', custo: 0.42, porAve: 1,     elast: 0.3, lead: 7,  erp: 418000, fisico: 410000 },
  { id: 'INS-002', nome: 'Caixa de papelão 20 kg', un: 'un', custo: 5.9,  porAve: 0.05,  elast: 0.9, lead: 10, erp: 31400,  fisico: 31000 },
  { id: 'INS-003', nome: 'Bandeja de isopor',    un: 'un', custo: 0.31, porAve: 0.3,   elast: 0.2, lead: 5,  erp: 151500, fisico: 150000 },
  { id: 'INS-004', nome: 'Condimento para tempero', un: 'kg', custo: 18.5, porAve: 0.012, elast: 1,   lead: 14, erp: 5600,   fisico: 5200 },
  { id: 'INS-005', nome: 'Hipoclorito de sódio', un: 'kg', custo: 6.8,  porAve: 0.008, elast: 0.5, lead: 6,  erp: 5150,   fisico: 5100 }
];

export const MOVS = [
  { dt: '2026-11-28T08:10:00', user: 'almox.silva', tipo: 'Entrada', insumo: 'Caixa de papelão 20 kg', qtd: 20000, motivo: 'NF 18452' },
  { dt: '2026-11-29T17:40:00', user: 'pcp.analista', tipo: 'Baixa Lote', insumo: 'Condimento para tempero', qtd: -540, motivo: 'Lote #398' },
  { dt: '2026-11-30T09:05:00', user: 'pcp.analista', tipo: 'Ajuste Inventário', insumo: 'Bandeja de isopor', qtd: -1500, motivo: 'Avaria na linha' }
];
