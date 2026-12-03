-- COGRAN - Controle de Insumos | MySQL 8.0+
-- O usuário da aplicação deve ser restrito ao banco cogran_insumos.

USE cogran_insumos;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  perfil ENUM('admin','pcp','almoxarife','gerente') NOT NULL DEFAULT 'almoxarife',
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  deve_trocar_senha BOOLEAN NOT NULL DEFAULT TRUE,
  ultimo_login DATETIME NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email),
  KEY idx_usuarios_ativo_perfil (ativo, perfil)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS insumos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(40) NOT NULL,
  nome VARCHAR(160) NOT NULL,
  descricao VARCHAR(500) NULL,
  unidade VARCHAR(20) NOT NULL,
  custo_unitario DECIMAL(14,4) NOT NULL DEFAULT 0,
  consumo_por_ave DECIMAL(14,6) NOT NULL DEFAULT 0,
  elasticidade_peso DECIMAL(5,3) NOT NULL DEFAULT 0,
  prazo_reposicao_dias INT UNSIGNED NOT NULL DEFAULT 0,
  estoque_minimo DECIMAL(14,3) NOT NULL DEFAULT 0,
  fornecedor VARCHAR(160) NULL,
  saldo_erp DECIMAL(16,3) NOT NULL DEFAULT 0,
  saldo_fisico DECIMAL(16,3) NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_por BIGINT UNSIGNED NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_insumos_codigo (codigo),
  KEY idx_insumos_nome (nome),
  KEY idx_insumos_ativo (ativo),
  CONSTRAINT fk_insumos_criado_por FOREIGN KEY (criado_por) REFERENCES usuarios(id) ON DELETE SET NULL,
  CONSTRAINT chk_insumos_custo CHECK (custo_unitario >= 0),
  CONSTRAINT chk_insumos_consumo CHECK (consumo_por_ave >= 0),
  CONSTRAINT chk_insumos_elasticidade CHECK (elasticidade_peso BETWEEN 0 AND 1),
  CONSTRAINT chk_insumos_estoques CHECK (saldo_erp >= 0 AND saldo_fisico >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS lotes_abate (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(60) NOT NULL,
  data_abate DATE NOT NULL,
  qtd_aves INT UNSIGNED NOT NULL,
  peso_medio_kg DECIMAL(7,3) NOT NULL,
  usuario_id BIGINT UNSIGNED NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_lotes_codigo (codigo),
  KEY idx_lotes_data (data_abate),
  CONSTRAINT fk_lotes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  CONSTRAINT chk_lotes_aves CHECK (qtd_aves > 0),
  CONSTRAINT chk_lotes_peso CHECK (peso_medio_kg > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  insumo_id BIGINT UNSIGNED NOT NULL,
  lote_id BIGINT UNSIGNED NULL,
  usuario_id BIGINT UNSIGNED NULL,
  tipo ENUM('CADASTRO_INICIAL','ENTRADA','SAIDA_MANUAL','BAIXA_LOTE','AJUSTE_INVENTARIO') NOT NULL,
  quantidade DECIMAL(16,3) NOT NULL COMMENT 'Variação física assinada: positiva para entrada e negativa para saída',
  delta_erp DECIMAL(16,3) NOT NULL DEFAULT 0,
  delta_fisico DECIMAL(16,3) NOT NULL DEFAULT 0,
  saldo_erp_antes DECIMAL(16,3) NOT NULL,
  saldo_erp_depois DECIMAL(16,3) NOT NULL,
  saldo_fisico_antes DECIMAL(16,3) NOT NULL,
  saldo_fisico_depois DECIMAL(16,3) NOT NULL,
  motivo VARCHAR(500) NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_mov_insumo_data (insumo_id, criado_em DESC),
  KEY idx_mov_usuario_data (usuario_id, criado_em DESC),
  CONSTRAINT fk_mov_insumo FOREIGN KEY (insumo_id) REFERENCES insumos(id),
  CONSTRAINT fk_mov_lote FOREIGN KEY (lote_id) REFERENCES lotes_abate(id) ON DELETE SET NULL,
  CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inventarios (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  insumo_id BIGINT UNSIGNED NOT NULL,
  usuario_id BIGINT UNSIGNED NULL,
  data_contagem DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  qtd_sistema DECIMAL(16,3) NOT NULL,
  qtd_fisica DECIMAL(16,3) NOT NULL,
  divergencia DECIMAL(16,3) NOT NULL,
  motivo VARCHAR(500) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_inventario_insumo_data (insumo_id, data_contagem DESC),
  CONSTRAINT fk_inv_insumo FOREIGN KEY (insumo_id) REFERENCES insumos(id),
  CONSTRAINT fk_inv_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS configuracoes (
  id TINYINT UNSIGNED NOT NULL,
  lote_atual VARCHAR(60) NOT NULL DEFAULT 'Lote #402',
  aves_por_dia INT UNSIGNED NOT NULL DEFAULT 45000,
  peso_medio_kg DECIMAL(7,3) NOT NULL DEFAULT 2.850,
  peso_referencia_kg DECIMAL(7,3) NOT NULL DEFAULT 2.600,
  atualizado_por BIGINT UNSIGNED NULL,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_config_usuario FOREIGN KEY (atualizado_por) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

INSERT INTO configuracoes (id, lote_atual, aves_por_dia, peso_medio_kg, peso_referencia_kg)
VALUES (1, 'Lote #402', 45000, 2.850, 2.600)
ON DUPLICATE KEY UPDATE id = VALUES(id);


-- Armazenamento persistente das sessões de login (express-mysql-session).
CREATE TABLE IF NOT EXISTS sessoes (
  session_id VARCHAR(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  expires INT UNSIGNED NOT NULL,
  data MEDIUMTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
  PRIMARY KEY (session_id),
  KEY idx_sessoes_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
