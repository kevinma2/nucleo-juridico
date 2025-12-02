-- Script de Limpeza e Recriação do Banco de Dados
-- Execute este script no SQL Editor do Supabase

-- ATENÇÃO: Este script vai APAGAR todas as tabelas e dados existentes!
-- Use apenas se o banco estiver vazio ou para desenvolvimento

-- 1. Remover tabelas existentes (se houver)
DROP TABLE IF EXISTS atendimentos CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;
DROP TABLE IF EXISTS enderecos CASCADE;

-- 2. Remover funções existentes
DROP FUNCTION IF EXISTS gerar_protocolo();
DROP FUNCTION IF EXISTS update_updated_at_column();

-- 3. Criar tabela de Endereços
CREATE TABLE enderecos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rua VARCHAR(255) NOT NULL,
  numero VARCHAR(10),
  complemento VARCHAR(100),
  bairro VARCHAR(100) NOT NULL,
  cep VARCHAR(10),
  cidade VARCHAR(100) NOT NULL,
  estado VARCHAR(2) NOT NULL,
  criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Criar tabela de Clientes
CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(255) NOT NULL,
  cpf VARCHAR(14) UNIQUE NOT NULL,
  data_nascimento DATE NOT NULL,
  telefone VARCHAR(20) NOT NULL,
  endereco_id UUID NOT NULL REFERENCES enderecos(id) ON DELETE RESTRICT,
  renda_familiar DECIMAL(10, 2) NOT NULL,
  atende_criterio BOOLEAN DEFAULT true,
  criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Criar tabela de Atendimentos
CREATE TABLE atendimentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocolo VARCHAR(50) UNIQUE NOT NULL DEFAULT '',
  cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  tipo_demanda VARCHAR(100) NOT NULL,
  descricao_caso TEXT NOT NULL,
  caso_sensivel BOOLEAN DEFAULT false,
  data_atendimento TIMESTAMP WITH TIME ZONE NOT NULL,
  horario VARCHAR(5) NOT NULL,
  canal_atendimento VARCHAR(50) NOT NULL,
  observacoes TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'AGENDADO',
  criado_por VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Criar Índices
CREATE INDEX idx_enderecos_bairro ON enderecos(bairro);
CREATE INDEX idx_enderecos_cidade ON enderecos(cidade);
CREATE INDEX idx_clientes_cpf ON clientes(cpf);
CREATE INDEX idx_clientes_nome ON clientes(nome);
CREATE INDEX idx_clientes_endereco_id ON clientes(endereco_id);
CREATE INDEX idx_atendimentos_cliente_id ON atendimentos(cliente_id);
CREATE INDEX idx_atendimentos_data ON atendimentos(data_atendimento);
CREATE INDEX idx_atendimentos_status ON atendimentos(status);
CREATE INDEX idx_atendimentos_protocolo ON atendimentos(protocolo);

-- 7. Criar função para atualizar timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.atualizado_em = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 8. Criar triggers para atualizar timestamp
CREATE TRIGGER update_enderecos_updated_at
  BEFORE UPDATE ON enderecos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clientes_updated_at
  BEFORE UPDATE ON clientes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_atendimentos_updated_at
  BEFORE UPDATE ON atendimentos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 9. Criar função para gerar protocolo
CREATE OR REPLACE FUNCTION gerar_protocolo()
RETURNS TRIGGER AS $$
DECLARE
  ano TEXT;
  mes TEXT;
  sequencia INTEGER;
BEGIN
  ano := TO_CHAR(NOW(), 'YYYY');
  mes := TO_CHAR(NOW(), 'MM');
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(protocolo FROM 11) AS INTEGER)), 0) + 1
  INTO sequencia
  FROM atendimentos
  WHERE protocolo LIKE '#' || ano || '-' || mes || '-%';
  
  NEW.protocolo := '#' || ano || '-' || mes || '-' || LPAD(sequencia::TEXT, 4, '0');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 10. Criar trigger para gerar protocolo
CREATE TRIGGER gerar_protocolo_atendimento
  BEFORE INSERT ON atendimentos
  FOR EACH ROW
  WHEN (NEW.protocolo IS NULL OR NEW.protocolo = '')
  EXECUTE FUNCTION gerar_protocolo();

-- Pronto! Banco recriado com sucesso.