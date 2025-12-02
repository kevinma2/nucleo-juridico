import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatarCEP(cep: string): string {
  const cepLimpo = cep.replace(/\D/g, "");
  if (cepLimpo.length <= 5) {
    return cepLimpo;
  }
  return `${cepLimpo.slice(0, 5)}-${cepLimpo.slice(5, 8)}`;
}

export function formatarCPF(cpf: string): string {
  const cpfLimpo = cpf.replace(/\D/g, "");
  
  if (cpfLimpo.length <= 3) {
    return cpfLimpo;
  }
  if (cpfLimpo.length <= 6) {
    return `${cpfLimpo.slice(0, 3)}.${cpfLimpo.slice(3)}`;
  }
  if (cpfLimpo.length <= 9) {
    return `${cpfLimpo.slice(0, 3)}.${cpfLimpo.slice(3, 6)}.${cpfLimpo.slice(6)}`;
  }
  return `${cpfLimpo.slice(0, 3)}.${cpfLimpo.slice(3, 6)}.${cpfLimpo.slice(6, 9)}-${cpfLimpo.slice(9, 11)}`;
}

export function validarCPF(cpf: string): boolean {
  const cpfLimpo = cpf.replace(/\D/g, "");
  
  // Verifica se tem 11 dígitos
  if (cpfLimpo.length !== 11) {
    return false;
  }
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(cpfLimpo)) {
    return false;
  }
  
  // Validação do primeiro dígito verificador
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpfLimpo.charAt(i)) * (10 - i);
  }
  let resto = 11 - (soma % 11);
  let digitoVerificador1 = resto === 10 || resto === 11 ? 0 : resto;
  
  if (digitoVerificador1 !== parseInt(cpfLimpo.charAt(9))) {
    return false;
  }
  
  // Validação do segundo dígito verificador
  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(cpfLimpo.charAt(i)) * (11 - i);
  }
  resto = 11 - (soma % 11);
  let digitoVerificador2 = resto === 10 || resto === 11 ? 0 : resto;
  
  if (digitoVerificador2 !== parseInt(cpfLimpo.charAt(10))) {
    return false;
  }
  
  return true;
}

export function formatarTelefone(telefone: string): string {
  const telefoneLimpo = telefone.replace(/\D/g, "");
  
  if (telefoneLimpo.length <= 2) {
    return telefoneLimpo;
  }
  if (telefoneLimpo.length <= 6) {
    return `(${telefoneLimpo.slice(0, 2)}) ${telefoneLimpo.slice(2)}`;
  }
  if (telefoneLimpo.length <= 10) {
    return `(${telefoneLimpo.slice(0, 2)}) ${telefoneLimpo.slice(2, 6)}-${telefoneLimpo.slice(6)}`;
  }
  return `(${telefoneLimpo.slice(0, 2)}) ${telefoneLimpo.slice(2, 7)}-${telefoneLimpo.slice(7, 11)}`;
}

export function formatarMoeda(valor: string): string {
  // Remove tudo que não é número
  const valorLimpo = valor.replace(/\D/g, "");
  
  if (!valorLimpo) {
    return "";
  }
  
  // Converte para número com centavos
  const valorNumero = parseFloat(valorLimpo) / 100;
  
  // Formata como moeda BRL
  return valorNumero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

export function desformatarMoeda(valor: string): number {
  // Remove R$, pontos e espaços, depois substitui vírgula por ponto
  const valorLimpo = valor.replace(/[R$\s.]/g, "").replace(",", ".");
  return parseFloat(valorLimpo) || 0;
}
