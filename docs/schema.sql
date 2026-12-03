-- PostgreSQL 15+
CREATE TABLE insumos (
  id SERIAL PRIMARY KEY,
  codigo TEXT UNIQUE NOT NULL,
  nome TEXT NOT NULL,
  unidade TEXT NOT NULL,
  custo_unitario NUMERIC(12,4) NOT NULL,
  prazo_reposicao_dias INT NOT NULL,
  saldo_erp NUMERIC(14,3) NOT NULL DEFAULT 0
);

CREATE TABLE lotes_abate (
  id SERIAL PRIMARY KEY,
  codigo TEXT UNIQUE NOT NULL,
  data_abate DATE NOT NULL,
  qtd_aves INT NOT NULL CHECK (qtd_aves > 0),
  peso_medio_kg NUMERIC(5,3) NOT NULL CHECK (peso_medio_kg > 0)
);

-- fator = 1 + elasticidade * (peso_medio / peso_referencia - 1)
CREATE TABLE parametros_consumo (
  insumo_id INT PRIMARY KEY REFERENCES insumos(id),
  consumo_por_ave NUMERIC(10,5) NOT NULL,
  elasticidade_peso NUMERIC(4,3) NOT NULL DEFAULT 0 CHECK (elasticidade_peso BETWEEN 0 AND 1),
  peso_referencia_kg NUMERIC(5,3) NOT NULL DEFAULT 2.600
);

CREATE TABLE movimentacoes_estoque (
  id BIGSERIAL PRIMARY KEY,
  insumo_id INT NOT NULL REFERENCES insumos(id),
  lote_id INT REFERENCES lotes_abate(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('ENTRADA','BAIXA_LOTE','AJUSTE_INVENTARIO')),
  quantidade NUMERIC(14,3) NOT NULL,
  motivo TEXT,
  usuario TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE inventarios (
  id SERIAL PRIMARY KEY,
  insumo_id INT NOT NULL REFERENCES insumos(id),
  data_contagem DATE NOT NULL,
  qtd_sistema NUMERIC(14,3) NOT NULL,
  qtd_fisica NUMERIC(14,3) NOT NULL,
  divergencia NUMERIC(14,3) GENERATED ALWAYS AS (qtd_fisica - qtd_sistema) STORED,
  motivo TEXT,
  usuario TEXT NOT NULL,
  CHECK (divergencia = 0 OR motivo IS NOT NULL)
);

CREATE INDEX ON movimentacoes_estoque (insumo_id, criado_em DESC);
