-- Execute como administrador do MySQL 8.0.
-- Substitua a senha por uma senha aleatória e forte antes de executar.
CREATE DATABASE IF NOT EXISTS cogran_insumos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

CREATE USER IF NOT EXISTS 'cogran_app'@'127.0.0.1'
  IDENTIFIED BY 'SUBSTITUA_POR_UMA_SENHA_FORTE_E_UNICA';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON cogran_insumos.* TO 'cogran_app'@'127.0.0.1';

FLUSH PRIVILEGES;
