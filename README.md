# Controle de Insumos · COGRAN

![React](https://img.shields.io/badge/React-18-61dafb) ![Vite](https://img.shields.io/badge/Vite-6-646cff) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8) ![Express](https://img.shields.io/badge/Express-5-000000) ![MySQL](https://img.shields.io/badge/MySQL-8-4479a1)

Solução da **InovaTech** para o desafio da **COGRAN** (Cooperativa dos Granjeiros do Oeste de Minas) em parceria com o **SENAI Pará de Minas**.

## O problema

O ERP baixa insumos por fórmulas fixas, mas o consumo real varia com o peso médio das aves abatidas. O estoque virtual se afasta do físico e o PCP precisa conferir várias planilhas para achar a origem.

## Funcionalidades

- Login com perfis (admin, PCP, almoxarife, gerente) e troca obrigatória da senha provisória.
- Painel com acuracidade, valor em estoque, itens críticos, giro e risco de ruptura.
- Simulador e apontamento de lote: consumo ERP × consumo dinâmico por peso médio.
- Inventário quinzenal com divergência e motivo obrigatório.
- Cronograma de compras: cobertura, ponto de pedido e data prevista.
- Cadastro de insumos com saldo inicial (ERP e físico) e estoque mínimo.
- Entrada e saída manual de estoque.
- Histórico de movimentações com auditoria (saldos antes e depois, usuário, lote).
- Gestão de usuários (somente admin).

## Perfis

| Ação | admin | pcp | almoxarife | gerente |
|---|:-:|:-:|:-:|:-:|
| Consultar painel, compras, histórico | ✔ | ✔ | ✔ | ✔ |
| Simular lote | ✔ | ✔ | ✔ | ✔ |
| Apontar lote, alterar peso de referência | ✔ | ✔ | | |
| Cadastrar e editar insumos | ✔ | ✔ | | |
| Entrada/saída e contagem de inventário | ✔ | ✔ | ✔ | |
| Gerenciar usuários | ✔ | | | |

As permissões são aplicadas no servidor (`src/lib/perfis.js`); a interface apenas esconde o que o perfil não pode fazer.

## Como rodar

Requer Node.js 18+ e MySQL 8.0+.

**1. Banco de dados** (como administrador do MySQL):

```bash
# edite a senha em docs/criar-banco-usuario.sql antes de executar
mysql -u root -p < docs/criar-banco-usuario.sql
mysql -u root -p < docs/schema.sql
```

**2. Configuração**

```bash
cp .env.example .env
# preencha DB_PASSWORD (a mesma do passo 1) e SESSION_SECRET (32+ caracteres aleatórios)
```

**3. Dependências, primeiro usuário e dados de exemplo**

```bash
npm install
npm run seed:admin   # cria o administrador (senha provisória)
npm run seed:demo    # opcional: 5 insumos de demonstração
```

**4. Desenvolvimento**

```bash
npm run dev          # API em :3001 + frontend em http://localhost:5173
```

**Produção** (o Express serve o frontend compilado):

```bash
npm run build
npm start            # http://localhost:3001
```

Atrás de HTTPS (Nginx, por exemplo), defina `COOKIE_SECURE=true` e `TRUST_PROXY=1` no `.env`.

## Estrutura

```
server/
├── index.js           # Express: sessão, segurança, rotas, frontend estático
├── auth.js, db.js, estoque.js, validate.js, serialize.js, config.js
├── routes/            # auth, usuarios, insumos, movimentacoes, inventarios, lotes, configuracoes
└── scripts/           # seed-admin.js, seed-demo.js
src/
├── App.jsx            # login, navegação e carga de dados
├── components/        # telas
└── lib/               # motor.js (cálculo), perfis.js (permissões), api.js (cliente REST)
docs/                  # PRD, arquitetura, schema.sql e criar-banco-usuario.sql
```

## Documentação

- [PRD](docs/PRD.md)
- [Arquitetura](docs/ARCHITECTURE.md)
- [Schema MySQL](docs/schema.sql) e [criação do banco/usuário](docs/criar-banco-usuario.sql)
- [Como contribuir](CONTRIBUTING.md)

## Créditos

InovaTech, com a COGRAN e o SENAI Pará de Minas (CFP Dr. Celso Charurí).
