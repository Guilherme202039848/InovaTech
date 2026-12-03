# Changelog

## 0.2.0

- Backend Express 5 + MySQL 8 (`server/`), substituindo os dados simulados.
- Autenticação por sessão (cookie httpOnly, sessões na tabela `sessoes`), perfis e troca obrigatória de senha.
- Telas novas: Insumos, Movimentação e Usuários; Histórico com filtros, paginação e saldos antes/depois.
- Peso de referência passou a vir da tabela `configuracoes` (antes fixo em 2,6 kg).
- Estoque mínimo do insumo passa a marcar o item como crítico (RN05).
- Motor de cálculo protegido contra insumo sem consumo (cobertura infinita) e base vazia.
- Schema migrado de PostgreSQL para MySQL 8; `docs/criar-banco-usuario.sql` cria banco e usuário da aplicação.

## 0.1.0

- Protótipo React com dados simulados.
