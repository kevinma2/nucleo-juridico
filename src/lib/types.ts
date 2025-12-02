export interface Cliente {
  id: string;
  nome: string;
  cpf: string;
  dataNascimento: Date;
  telefone: string;
  endereco: Endereco;
  rendaFamiliar: number;
  atendecriterio: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface Endereco {
  rua: string;
  numero?: string;
  complemento?: string;
  bairro: string;
  cep?: string;
  cidade: string;
  estado: string;
}

export enum TipoDemanda {
  PENSAO_ALIMENTICIA = "Pensão Alimentícia",
  GUARDA_DE_MENOR = "Guarda de Menor",
  REGULAMENTACAO_VISITAS = "Regulamentação de Visitas",
  DIVORCIO = "Divórcio",
  VIOLENCIA_DOMESTICA = "Violência Doméstica",
  OUTRO = "Outro",
}

export enum StatusAtendimento {
  AGENDADO = "AGENDADO",
  REALIZADO = "REALIZADO",
  NAO_COMPARECEU = "NAO_COMPARECEU",
  REAGENDADO = "REAGENDADO",
  CANCELADO = "CANCELADO",
}

export enum CanalAtendimento {
  PRESENCIAL = "Presencial",
  WHATSAPP = "WhatsApp",
  TELEFONE = "Telefone",
}

export interface Atendimento {
  id: string;
  protocolo: string;
  clienteId: string;
  cliente?: Cliente;
  tipoDemanda: TipoDemanda;
  descricaoCaso: string;
  casoSensivel: boolean;
  dataAtendimento: Date;
  horario: string;
  canalAtendimento: CanalAtendimento;
  observacoes?: string;
  status: StatusAtendimento;
  criadoPor: string;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface Estatisticas {
  hoje: number;
  semana: number;
  mes: number;
}

export interface ResumoMensal {
  total: number;
  realizados: number;
  faltas: number;
  percentualRealizados: number;
  percentualFaltas: number;
}

export interface DemandaPorTipo {
  tipo: TipoDemanda;
  quantidade: number;
  percentual: number;
}

export interface FaixaEtaria {
  faixa: string;
  quantidade: number;
  percentual: number;
}

export interface DistribuicaoBairro {
  bairro: string;
  quantidade: number;
  percentual: number;
}

export interface Relatorio {
  periodo: string;
  resumo: ResumoMensal;
  demandas: DemandaPorTipo[];
  faixasEtarias: FaixaEtaria[];
  bairros: DistribuicaoBairro[];
}

export interface NovoAtendimentoForm {
  // Etapa 1 - Cliente
  nome: string;
  cpf: string;
  dataNascimento: string;
  telefone: string;
  rua: string;
  numero?: string;
  complemento?: string;
  bairro: string;
  cep?: string;
  rendaFamiliar: number;
  
  // Etapa 2 - Caso
  tipoDemanda: TipoDemanda;
  descricaoCaso: string;
  casoSensivel: boolean;
  
  // Etapa 3 - Agendamento
  dataAtendimento: string;
  horario: string;
  canalAtendimento: CanalAtendimento;
  observacoes?: string;
}
