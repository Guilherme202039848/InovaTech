# Controle de Insumos · COGRAN

![React](https://img.shields.io/badge/React-18-61dafb) ![Vite](https://img.shields.io/badge/Vite-6-646cff) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8) ![Recharts](https://img.shields.io/badge/Recharts-2-22b5bf)

Solução da **InovaTech** para o desafio da **COGRAN** (Cooperativa dos Granjeiros do Oeste de Minas) em parceria com o **SENAI Pará de Minas**.

## O problema

O ERP baixa insumos por fórmulas fixas, mas o consumo real varia com o peso médio das aves abatidas. O estoque virtual se afasta do físico e o PCP precisa conferir várias planilhas para achar a origem.

## Funcionalidades

- Painel com acuracidade, valor em estoque, itens críticos, giro e risco de ruptura.
- Simulador de lote: consumo ERP × consumo dinâmico por peso médio.
- Inventário quinzenal com divergência e motivo obrigatório.
- Cronograma de compras: cobertura, ponto de pedido e data prevista.
- Histórico de movimentações com auditoria.

## Como rodar

Requer Node.js 18 ou superior.

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173). Para gerar a versão de produção: `npm run build`.

## Estrutura

```
src/
├── App.jsx            # navegação e estado
├── components/        # Dashboard, Simulador, Inventario, Compras, Historico
├── lib/motor.js       # regras de cálculo
└── data/mock.js       # dados simulados
docs/                  # PRD, arquitetura e schema.sql
```

## Documentação

- [PRD](docs/PRD.md)
- [Arquitetura](docs/ARCHITECTURE.md)
- [Schema SQL](docs/schema.sql)
- [Como contribuir](CONTRIBUTING.md)

## Créditos

InovaTech, com a COGRAN e o SENAI Pará de Minas (CFP Dr. Celso Charurí).
