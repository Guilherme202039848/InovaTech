import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ReferenceLine, ResponsiveContainer } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { kpis, fator, status, cobertura, DIAS_QUINZENA, num, brl, COR, ROT } from '../lib/motor';

export default function Dashboard({ ins, prog }) {
  const k = kpis(ins, prog);
  const cards = [
    ['Acuracidade do estoque', `${num(k.acuracia, 1)}%`],
    ['Valor em estoque', brl(k.valor)],
    ['Itens em estoque crítico', k.criticos],
    ['Giro anual', `${num(k.giro, 1)}x`]
  ];
  // Desvio de consumo na quinzena, em % sobre o consumo teórico do ERP (linha em 0).
  const dados = ins.map(i => {
    const teorico = DIAS_QUINZENA * prog.aves * i.porAve;
    return {
      nome: i.nome.split(' ')[0],
      din: +((fator(i, prog.peso, prog.ref) - 1) * 100).toFixed(1),
      fis: teorico > 0 ? +(((i.erp - i.fisico) / teorico) * 100).toFixed(1) : 0
    };
  });
  const alertas = ins.filter(i => status(i, prog) !== 'ok');
  if (!ins.length) return <div className="card text-sm text-slate-500">Nenhum insumo cadastrado. Cadastre insumos na aba Insumos para ver o painel.</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([t, v]) => (
          <div key={t} className="card">
            <p className="text-sm text-slate-500">{t}</p>
            <p className="text-2xl font-semibold text-slate-900">{v}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 className="mb-2 font-semibold">Desvio de consumo em relação ao ERP (%)</h2>
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={dados}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nome" /><YAxis /><Tooltip /><Legend />
              <ReferenceLine y={0} stroke="#0f172a" label="ERP" />
              <Bar dataKey="din" name="Consumo dinâmico" fill="#1e3a8a" />
              <Bar dataKey="fis" name="Contagem física" fill="#0d9488" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card">
        <h2 className="mb-2 flex items-center gap-2 font-semibold">
          <AlertTriangle size={18} className="text-amber-600" />Risco de ruptura ({prog.lote}, {num(prog.aves)} aves, {num(prog.peso, 2)} kg)
        </h2>
        {alertas.length ? (
          <ul className="divide-y">
            {alertas.map(i => {
              const s = status(i, prog);
              return (
                <li key={i.id} className="flex justify-between gap-2 py-2 text-sm">
                  <span>{i.nome}: cobre {num(cobertura(i, prog), 1)} dias; reposição leva {i.lead}{i.fisico < i.minimo ? `; abaixo do mínimo (${num(i.minimo)} ${i.un})` : ''}</span>
                  <span className={`tag ${COR[s]}`}>{ROT[s]}</span>
                </li>
              );
            })}
          </ul>
        ) : <p className="text-sm text-slate-500">Nenhum insumo em risco.</p>}
      </div>
    </div>
  );
}
