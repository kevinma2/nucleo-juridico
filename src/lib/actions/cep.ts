"use server";

export interface EnderecoViaCEP {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

export async function buscarCEP(cep: string): Promise<EnderecoViaCEP | null> {
  try {
    // Remove caracteres não numéricos
    const cepLimpo = cep.replace(/\D/g, "");

    // Valida se tem 8 dígitos
    if (cepLimpo.length !== 8) {
      return null;
    }

    // Busca na API ViaCEP
    const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
    
    if (!response.ok) {
      return null;
    }

    const dados: EnderecoViaCEP = await response.json();

    // Verifica se houve erro na busca
    if (dados.erro) {
      return null;
    }

    return dados;
  } catch (error) {
    console.error("Erro ao buscar CEP:", error);
    return null;
  }
}
