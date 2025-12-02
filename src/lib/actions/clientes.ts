"use server";

import { supabase } from "@/lib/supabase";
import { NovoAtendimentoForm, StatusAtendimento, Cliente } from "@/lib/types";

export async function criarAtendimento(dados: NovoAtendimentoForm) {
  try {
    // 1. Verificar se cliente já existe (por CPF)
    let clienteId: string;
    const cpfLimpo = dados.cpf.replace(/\D/g, "");
    
    const { data: clienteExistente } = await supabase
      .from("clientes")
      .select("id")
      .eq("cpf", dados.cpf)
      .single();

    if (clienteExistente) {
      clienteId = clienteExistente.id;
    } else {
      // 2. Criar endereço primeiro
      const { data: novoEndereco, error: enderecoError } = await supabase
        .from("enderecos")
        .insert({
          rua: dados.rua,
          numero: dados.numero,
          complemento: dados.complemento,
          bairro: dados.bairro,
          cep: dados.cep,
          cidade: "Foz do Iguaçu", // Valor padrão, ajuste se necessário
          estado: "PR", // Valor padrão, ajuste se necessário
        })
        .select()
        .single();

      if (enderecoError) throw enderecoError;

      // 3. Criar cliente com referência ao endereço
      const { data: novoCliente, error: clienteError } = await supabase
        .from("clientes")
        .insert({
          nome: dados.nome,
          cpf: dados.cpf,
          data_nascimento: dados.dataNascimento,
          telefone: dados.telefone,
          endereco_id: novoEndereco.id,
          renda_familiar: dados.rendaFamiliar,
          atende_criterio: true, // Assumindo que atende critério, ajuste se necessário
        })
        .select()
        .single();

      if (clienteError) throw clienteError;
      clienteId = novoCliente.id;
    }

    // 4. Criar atendimento
    const { data: atendimento, error: atendimentoError } = await supabase
      .from("atendimentos")
      .insert({
        cliente_id: clienteId,
        tipo_demanda: dados.tipoDemanda,
        descricao_caso: dados.descricaoCaso,
        caso_sensivel: dados.casoSensivel,
        data_atendimento: new Date(`${dados.dataAtendimento}T${dados.horario}:00`).toISOString(),
        horario: dados.horario,
        canal_atendimento: dados.canalAtendimento,
        observacoes: dados.observacoes,
        status: StatusAtendimento.AGENDADO,
        criado_por: "Sistema", // Substituir por usuário logado quando implementar autenticação
      })
      .select()
      .single();

    if (atendimentoError) throw atendimentoError;

    return {
      success: true,
      message: "Atendimento cadastrado com sucesso!",
      protocolo: atendimento.protocolo,
      dataAtendimento: dados.dataAtendimento,
      horario: dados.horario,
    };
  } catch (error) {
    console.error("Erro ao criar atendimento:", error);
    return {
      success: false,
      message: "Erro ao cadastrar atendimento. Tente novamente.",
      protocolo: "",
      dataAtendimento: "",
      horario: "",
    };
  }
}

export async function validarCPF(cpf: string): Promise<boolean> {
  // Remove caracteres não numéricos
  const cpfLimpo = cpf.replace(/\D/g, "");
  
  // Verifica se tem 11 dígitos
  if (cpfLimpo.length !== 11) return false;
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(cpfLimpo)) return false;
  
  // Validação dos dígitos verificadores
  let soma = 0;
  let resto;

  for (let i = 1; i <= 9; i++) {
    soma += parseInt(cpfLimpo.substring(i - 1, i)) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpfLimpo.substring(9, 10))) return false;

  soma = 0;
  for (let i = 1; i <= 10; i++) {
    soma += parseInt(cpfLimpo.substring(i - 1, i)) * (12 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cpfLimpo.substring(10, 11))) return false;

  return true;
}

export async function buscarClientePorCPF(cpf: string) {
  try {
    const { data, error } = await supabase
      .from("clientes")
      .select(`
        *,
        enderecos (*)
      `)
      .eq("cpf", cpf)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Não encontrado
      throw error;
    }

    if (!data) return null;

    const cliente: Cliente = {
      id: data.id,
      nome: data.nome,
      cpf: data.cpf,
      dataNascimento: new Date(data.data_nascimento),
      telefone: data.telefone,
      endereco: {
        rua: data.enderecos.rua,
        numero: data.enderecos.numero,
        complemento: data.enderecos.complemento,
        bairro: data.enderecos.bairro,
        cep: data.enderecos.cep,
        cidade: data.enderecos.cidade,
        estado: data.enderecos.estado,
      },
      rendaFamiliar: parseFloat(data.renda_familiar),
      atendecriterio: data.atende_criterio,
      criadoEm: new Date(data.criado_em),
      atualizadoEm: new Date(data.atualizado_em),
    };

    return cliente;
  } catch (error) {
    console.error("Erro ao buscar cliente:", error);
    return null;
  }
}

export async function verificarDisponibilidadeHorario(
  data: string,
  horario: string
): Promise<boolean> {
  try {
    const dataHoraCompleta = new Date(`${data}T${horario}:00`).toISOString();

    const { data: atendimentos, error } = await supabase
      .from("atendimentos")
      .select("id")
      .eq("data_atendimento", dataHoraCompleta)
      .in("status", [StatusAtendimento.AGENDADO, StatusAtendimento.REAGENDADO]);

    if (error) throw error;

    // Retorna true se não houver atendimentos (horário disponível)
    return !atendimentos || atendimentos.length === 0;
  } catch (error) {
    console.error("Erro ao verificar disponibilidade:", error);
    return true; // Em caso de erro, permite o agendamento
  }
}
