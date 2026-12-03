# Arquitetura e modelagem de dados

## Visão geral

```mermaid
flowchart LR
  U[Analista de PCP / Almoxarife] --> F[Frontend React + Vite]
  F -->|REST/JSON| A[API REST]
  A --> DB[(PostgreSQL)]
  ERP[ERP da COGRAN] -->|saldo e baixas| A
```

Hoje o frontend roda com dados simulados em `src/data/mock.js`. O motor de cálculo (`src/lib/motor.js`) não depende de tela e pode migrar para a API sem mudanças.

## Modelo de dados

```mermaid
erDiagram
  insumos ||--|| parametros_consumo : tem
  insumos ||--o{ movimentacoes_estoque : registra
  insumos ||--o{ inventarios : conta
  lotes_abate ||--o{ movimentacoes_estoque : gera
```

O script completo está em [`schema.sql`](schema.sql).

## Fórmula dinâmica

`consumo = aves × consumo_por_ave × (1 + elasticidade × (peso_medio / peso_referencia − 1))`

## Próximos passos

- API REST (endpoints de insumos, lotes, inventários e movimentações).
- Autenticação e perfis (analista, almoxarife, gerente).
- Importação do saldo do ERP.
