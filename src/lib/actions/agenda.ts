"use server";

import { supabase } from "@/lib/supabase";
import { Atendimento, StatusAtendimento } from "@/lib/types";

// Função auxiliar para converter dados do banco para o tipo Atendimento
function converterAtendimento(row: any): Atendimento {
  return {
    id: row.id,
    protocolo: row.protocolo,
    clienteId: row.cliente_id,
    cliente: row.clientes ? {
      id: row.clientes.id,
      nome: row.clientes.nome,
      cpf: row.clientes.cpf,
      dataNascimento: new Date(row.clientes.data_nascimento),
      telefone: row.clientes.telefone,
      endereco: row.clientes.enderecos ? {
        rua: row.clientes.enderecos.rua,
        numero: row.clientes.enderecos.numero,
        complemento: row.clientes.enderecos.complemento,
        bairro: row.clientes.enderecos.bairro,
        cep: row.clientes.enderecos.cep,
        cidade: row.clientes.enderecos.cidade,
        estado: row.clientes.enderecos.estado,
      } : {
        rua: "",
        bairro: "",
        cidade: "",
        estado: "",
      },
      rendaFamiliar: parseFloat(row.clientes.renda_familiar),
      atendecriterio: row.clientes.atende_criterio,
      criadoEm: new Date(row.clientes.criado_em),
      atualizadoEm: new Date(row.clientes.atualizado_em),
    } : undefined,
    tipoDemanda: row.tipo_demanda as any,
    descricaoCaso: row.descricao_caso,
    casoSensivel: row.caso_sensivel,
    dataAtendimento: new Date(row.data_atendimento),
    horario: row.horario,
    canalAtendimento: row.canal_atendimento as any,
    observacoes: row.observacoes,
    status: row.status as StatusAtendimento,
    criadoPor: row.criado_por,
    criadoEm: new Date(row.criado_em),
    atualizadoEm: new Date(row.atualizado_em),
  };
}

export async function obterAtendimentosPorData(data: Date) {
  try {
    const inicioDia = new Date(data);
    inicioDia.setHours(0, 0, 0, 0);
    
    const fimDia = new Date(data);
    fimDia.setHours(23, 59, 59, 999);

    const { data: atendimentos, error } = await supabase
      .from("atendimentos")
      .select(`
        *,
        clientes (
          *,
          enderecos (*)
        )
      `)
      .gte("data_atendimento", inicioDia.toISOString())
      .lte("data_atendimento", fimDia.toISOString())
      .order("horario", { ascending: true });

    if (error) throw error;

    return atendimentos ? atendimentos.map(converterAtendimento) : [];
  } catch (error) {
    console.error("Erro ao obter atendimentos por data:", error);
    return [];
  }
}

export async function obterAtendimentosSemana(dataInicio: Date, dataFim: Date) {
  try {
    const { data: atendimentos, error } = await supabase
      .from("atendimentos")
      .select("data_atendimento")
      .gte("data_atendimento", dataInicio.toISOString())
      .lte("data_atendimento", dataFim.toISOString());

    if (error) throw error;

    // Agrupar atendimentos por data
    const contagemPorDia: Record<string, number> = {};
    
    atendimentos?.forEach((atendimento) => {
      const data = new Date(atendimento.data_atendimento);
      const dataStr = data.toISOString().split('T')[0];
      contagemPorDia[dataStr] = (contagemPorDia[dataStr] || 0) + 1;
    });

    return contagemPorDia;
  } catch (error) {
    console.error("Erro ao obter atendimentos da semana:", error);
    return {};
  }
}
