"use server";

import { supabase } from "@/lib/supabase";
import { Relatorio, StatusAtendimento } from "@/lib/types";

export async function obterRelatorioMensal(mes: number, ano: number): Promise<Relatorio> {
  try {
    const inicioMes = new Date(ano, mes - 1, 1);
    const fimMes = new Date(ano, mes, 0, 23, 59, 59, 999);

    // Buscar todos os atendimentos do mês
    const { data: atendimentos, error } = await supabase
      .from("atendimentos")
      .select(`
        *,
        clientes (
          *,
          enderecos (*)
        )
      `)
      .gte("data_atendimento", inicioMes.toISOString())
      .lte("data_atendimento", fimMes.toISOString());

    if (error) throw error;

    const total = atendimentos?.length || 0;
    const realizados = atendimentos?.filter(a => a.status === StatusAtendimento.REALIZADO).length || 0;
    const faltas = atendimentos?.filter(a => a.status === StatusAtendimento.NAO_COMPARECEU).length || 0;

    // Calcular demandas por tipo
    const demandasMap = new Map<string, number>();
    atendimentos?.forEach(a => {
      const count = demandasMap.get(a.tipo_demanda) || 0;
      demandasMap.set(a.tipo_demanda, count + 1);
    });

    const demandas = Array.from(demandasMap.entries()).map(([tipo, quantidade]) => ({
      tipo: tipo as any,
      quantidade,
      percentual: total > 0 ? (quantidade / total) * 100 : 0,
    })).sort((a, b) => b.quantidade - a.quantidade);

    // Calcular faixas etárias
    const faixasMap = new Map<string, number>();
    atendimentos?.forEach(a => {
      if (a.clientes?.data_nascimento) {
        const idade = new Date().getFullYear() - new Date(a.clientes.data_nascimento).getFullYear();
        let faixa = "60+ anos";
        if (idade < 26) faixa = "18-25 anos";
        else if (idade < 36) faixa = "26-35 anos";
        else if (idade < 46) faixa = "36-45 anos";
        else if (idade < 61) faixa = "46-60 anos";
        
        const count = faixasMap.get(faixa) || 0;
        faixasMap.set(faixa, count + 1);
      }
    });

    const faixasEtarias = Array.from(faixasMap.entries()).map(([faixa, quantidade]) => ({
      faixa,
      quantidade,
      percentual: total > 0 ? (quantidade / total) * 100 : 0,
    }));

    // Calcular distribuição por bairro
    const bairrosMap = new Map<string, number>();
    atendimentos?.forEach(a => {
      if (a.clientes?.enderecos?.bairro) {
        const count = bairrosMap.get(a.clientes.enderecos.bairro) || 0;
        bairrosMap.set(a.clientes.enderecos.bairro, count + 1);
      }
    });

    const bairros = Array.from(bairrosMap.entries())
      .map(([bairro, quantidade]) => ({
        bairro,
        quantidade,
        percentual: total > 0 ? (quantidade / total) * 100 : 0,
      }))
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 5); // Top 5 bairros

    return {
      periodo: `${mes.toString().padStart(2, '0')}/${ano}`,
      resumo: {
        total,
        realizados,
        faltas,
        percentualRealizados: total > 0 ? (realizados / total) * 100 : 0,
        percentualFaltas: total > 0 ? (faltas / total) * 100 : 0,
      },
      demandas,
      faixasEtarias,
      bairros,
    };
  } catch (error) {
    console.error("Erro ao obter relatório mensal:", error);
    return {
      periodo: `${mes}/${ano}`,
      resumo: {
        total: 0,
        realizados: 0,
        faltas: 0,
        percentualRealizados: 0,
        percentualFaltas: 0,
      },
      demandas: [],
      faixasEtarias: [],
      bairros: [],
    };
  }
}

export async function exportarRelatorioPDF(mes: number, ano: number) {
  // Implementação futura - integração com biblioteca de geração de PDF
  return {
    success: false,
    message: "Funcionalidade de exportação PDF em desenvolvimento",
  };
}

export async function exportarRelatorioExcel(mes: number, ano: number) {
  // Implementação futura - integração com biblioteca de geração de Excel
  return {
    success: false,
    message: "Funcionalidade de exportação Excel em desenvolvimento",
  };
}
