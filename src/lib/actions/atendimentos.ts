"use server";

import { supabase } from "@/lib/supabase";
import { Atendimento, StatusAtendimento, Cliente } from "@/lib/types";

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

export async function obterAtendimentosProximos() {
  try {
    const { data, error } = await supabase
      .from("atendimentos")
      .select(`
        *,
        clientes (
          *,
          enderecos (*)
        )
      `)
      .eq("status", StatusAtendimento.AGENDADO)
      .order("data_atendimento", { ascending: true })
      .limit(10);

    if (error) throw error;

    return data ? data.map(converterAtendimento) : [];
  } catch (error) {
    console.error("Erro ao obter atendimentos próximos:", error);
    return [];
  }
}

export async function obterEstatisticasDashboard() {
  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const fimHoje = new Date(hoje);
    fimHoje.setHours(23, 59, 59, 999);

    const inicioSemana = new Date(hoje);
    inicioSemana.setDate(hoje.getDate() - hoje.getDay());
    
    const fimSemana = new Date(inicioSemana);
    fimSemana.setDate(inicioSemana.getDate() + 6);
    fimSemana.setHours(23, 59, 59, 999);

    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 23, 59, 59, 999);

    const [hojeConta, semanaConta, mesConta] = await Promise.all([
      supabase
        .from("atendimentos")
        .select("id", { count: "exact", head: true })
        .gte("data_atendimento", hoje.toISOString())
        .lte("data_atendimento", fimHoje.toISOString()),
      supabase
        .from("atendimentos")
        .select("id", { count: "exact", head: true })
        .gte("data_atendimento", inicioSemana.toISOString())
        .lte("data_atendimento", fimSemana.toISOString()),
      supabase
        .from("atendimentos")
        .select("id", { count: "exact", head: true })
        .gte("data_atendimento", inicioMes.toISOString())
        .lte("data_atendimento", fimMes.toISOString()),
    ]);

    return {
      hoje: hojeConta.count || 0,
      semana: semanaConta.count || 0,
      mes: mesConta.count || 0,
    };
  } catch (error) {
    console.error("Erro ao obter estatísticas:", error);
    return { hoje: 0, semana: 0, mes: 0 };
  }
}

export async function obterAtendimentoPorId(id: string) {
  try {
    const { data, error } = await supabase
      .from("atendimentos")
      .select(`
        *,
        clientes (
          *,
          enderecos (*)
        )
      `)
      .eq("id", id)
      .single();

    if (error) throw error;

    return data ? converterAtendimento(data) : null;
  } catch (error) {
    console.error("Erro ao obter atendimento:", error);
    return null;
  }
}

export async function marcarAtendimentoComoRealizado(id: string) {
  try {
    const { error } = await supabase
      .from("atendimentos")
      .update({ 
        status: StatusAtendimento.REALIZADO,
        atualizado_em: new Date().toISOString()
      })
      .eq("id", id);

    if (error) throw error;

    return { success: true, message: "Atendimento marcado como realizado!" };
  } catch (error) {
    console.error("Erro ao marcar atendimento como realizado:", error);
    return { success: false, message: "Erro ao atualizar atendimento" };
  }
}

export async function marcarAtendimentoComoFaltou(id: string) {
  try {
    const { error } = await supabase
      .from("atendimentos")
      .update({ 
        status: StatusAtendimento.NAO_COMPARECEU,
        atualizado_em: new Date().toISOString()
      })
      .eq("id", id);

    if (error) throw error;

    return { success: true, message: "Atendimento marcado como não compareceu!" };
  } catch (error) {
    console.error("Erro ao marcar atendimento como faltou:", error);
    return { success: false, message: "Erro ao atualizar atendimento" };
  }
}
