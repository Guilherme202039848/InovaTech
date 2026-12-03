# Arquitetura e modelagem de dados

## Visão geral

```mermaid
flowchart LR
  U[Analista de PCP / Almoxarife / Gerente] --> F[Frontend React + Vite]
  F -->|REST/JSON + cookie de sessão| A[API Express]
  A --> DB[(MySQL 8)]
  ERP[ERP da COGRAN] -.->|importação de saldo: próximo passo| A
```

Em produção o Express serve o frontend compilado (`dist/`) e a API no mesmo endereço, sem CORS. Em desenvolvimento o Vite encaminha `/api` para a porta 3001.

O motor de cálculo (`src/lib/motor.js`) não depende de tela e é usado pelos dois lados: o frontend para simular e o servidor para gravar as baixas de lote, garantindo o mesmo resultado.

## Segurança

- Banco: o usuário `cogran_app` só conecta de `127.0.0.1` e só tem `SELECT/INSERT/UPDATE/DELETE` em `cogran_insumos` (sem DDL). Por isso as tabelas, inclusive `sessoes`, vêm do `schema.sql`.
- Senhas: bcrypt (custo 12), mínimo de 10 caracteres com letras e números; senha provisória obriga troca.
- Sessão: cookie `httpOnly`, `SameSite=Lax`, `secure` em HTTPS, regenerada no login; guardada na tabela `sessoes`.
- A cada requisição o usuário é relido do banco: desativar ou mudar perfil vale na hora.
- Login limitado a 10 falhas por IP a cada 15 minutos; resposta genérica para e-mail ou senha inválidos.
- Requisições que alteram dados com `Origin` diferente do host são recusadas; cabeçalhos via Helmet.
- Perfis aplicados no servidor (`src/lib/perfis.js`).

## Modelo de dados

```mermaid
erDiagram
  usuarios ||--o{ insumos : cadastra
  usuarios ||--o{ lotes_abate : aponta
  usuarios ||--o{ movimentacoes_estoque : registra
  usuarios ||--o{ inventarios : conta
  insumos ||--o{ movimentacoes_estoque : tem
  insumos ||--o{ inventarios : conta
  lotes_abate ||--o{ movimentacoes_estoque : gera
```

Tabelas auxiliares: `configuracoes` (linha única: lote atual, aves/dia, peso médio e peso de referência) e `sessoes`. O script completo está em [`schema.sql`](schema.sql); a criação do banco e do usuário em [`criar-banco-usuario.sql`](criar-banco-usuario.sql).

Parâmetros de consumo ficam na própria tabela `insumos` (`consumo_por_ave`, `elasticidade_peso`).

## Movimentações

Todo saldo muda por `server/estoque.js`, dentro de uma transação com a linha do insumo travada (`FOR UPDATE`). Cada movimentação grava `delta_erp`, `delta_fisico` e os saldos antes/depois.

| Tipo | Δ ERP | Δ físico |
|---|---|---|
| CADASTRO_INICIAL | saldo ERP informado | saldo físico informado |
| ENTRADA | + quantidade | + quantidade |
| SAIDA_MANUAL | − quantidade | − quantidade |
| BAIXA_LOTE | − aves × consumo/ave (fórmula fixa) | − consumo dinâmico |
| AJUSTE_INVENTARIO | contagem − saldo ERP | contagem − saldo físico |

## API

| Rota | Perfis |
|---|---|
| `POST /api/auth/login`, `/logout`, `GET /api/auth/me`, `POST /api/auth/trocar-senha` | todos |
| `GET /api/insumos`, `/configuracoes`, `/movimentacoes` | autenticados |
| `POST/PUT/PATCH /api/insumos`, `PUT /api/configuracoes`, `POST /api/lotes` | admin, pcp |
| `POST /api/movimentacoes`, `POST /api/inventarios` | admin, pcp, almoxarife |
| `/api/usuarios` | admin |

## Fórmula dinâmica

`consumo = aves × consumo_por_ave × (1 + elasticidade × (peso_medio / peso_referencia − 1))`

## Próximos passos

- Importação do saldo do ERP.
- Trigger no MySQL bloqueando `UPDATE`/`DELETE` em `movimentacoes_estoque` (hoje a imutabilidade é garantida pela API, mas o usuário do banco tem esses privilégios).
- Testes automatizados da API.
