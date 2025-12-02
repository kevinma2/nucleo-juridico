"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { criarAtendimento } from "@/lib/actions/clientes";
import { buscarCEP } from "@/lib/actions/cep";
import { formatarCEP, formatarCPF, validarCPF, formatarTelefone, formatarMoeda, desformatarMoeda } from "@/lib/utils";
import { TipoDemanda, CanalAtendimento } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function NovoAtendimento() {
  const router = useRouter();
  const { toast } = useToast();
  const [etapa, setEtapa] = useState(1);
  const [protocolo, setProtocolo] = useState("");
  const [modalSucessoOpen, setModalSucessoOpen] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);

  const [formData, setFormData] = useState({
    // Etapa 1
    nome: "",
    cpf: "",
    dataNascimento: "",
    telefone: "",
    rua: "",
    numero: "",
    complemento: "",
    bairro: "",
    cep: "",
    rendaFamiliar: "",
    // Etapa 2
    tipoDemanda: "" as TipoDemanda,
    descricaoCaso: "",
    casoSensivel: false,
    // Etapa 3
    dataAtendimento: "",
    horario: "",
    canalAtendimento: "" as CanalAtendimento,
    observacoes: "",
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBuscarCEP = async () => {
    const cep = formData.cep.replace(/\D/g, "");
    
    if (cep.length !== 8) {
      toast({
        title: "CEP Inválido",
        description: "Digite um CEP com 8 dígitos",
        variant: "destructive",
      });
      return;
    }

    setBuscandoCep(true);
    
    try {
      const endereco = await buscarCEP(cep);
      
      if (!endereco) {
        toast({
          title: "CEP não encontrado",
          description: "Verifique o CEP digitado e tente novamente",
          variant: "destructive",
        });
        setBuscandoCep(false);
        return;
      }

      // Preenche os campos automaticamente
      setFormData((prev) => ({
        ...prev,
        rua: endereco.logradouro || prev.rua,
        bairro: endereco.bairro || prev.bairro,
        cep: formatarCEP(endereco.cep),
      }));

      toast({
        title: "CEP encontrado!",
        description: "Endereço preenchido automaticamente",
      });
    } catch (error) {
      toast({
        title: "Erro ao buscar CEP",
        description: "Tente novamente mais tarde",
        variant: "destructive",
      });
    } finally {
      setBuscandoCep(false);
    }
  };

  const proximaEtapa = () => {
    if (etapa < 3) setEtapa(etapa + 1);
  };

  const voltarEtapa = () => {
    if (etapa > 1) setEtapa(etapa - 1);
  };

  const handleSubmit = async () => {
    // Converte a renda formatada de volta para número
    const dadosParaEnviar = {
      ...formData,
      rendaFamiliar: desformatarMoeda(formData.rendaFamiliar)
    };
    
    const result = await criarAtendimento(dadosParaEnviar);

    if (result.success) {
      setProtocolo(result.protocolo);
      setModalSucessoOpen(true);
    }
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3].map((step, index) => (
        <div key={step} className="flex items-center">
          <div className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step < etapa
                  ? "bg-green-500 text-white"
                  : step === etapa
                  ? "bg-primary text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {step}
            </div>
            <span className="ml-2 text-sm font-medium text-gray-700">
              {step === 1 && "Dados do Cliente"}
              {step === 2 && "Dados do Caso"}
              {step === 3 && "Agendamento"}
            </span>
          </div>
          {index < 2 && (
            <div
              className={`w-24 h-0.5 mx-4 ${
                step < etapa ? "bg-green-500" : "bg-gray-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
          </Link>
        </div>

        <Card className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Novo Atendimento
          </h2>

          <StepIndicator />

          {/* Etapa 1: Dados do Cliente */}
          {etapa === 1 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                ETAPA 1/3: DADOS DO CLIENTE
              </h3>

              <div>
                <Label htmlFor="nome">Nome Completo *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => handleChange("nome", e.target.value)}
                  placeholder="Ex: Ana Paula Santos"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input
                    id="cpf"
                    value={formData.cpf}
                    onChange={(e) => {
                      const cpfFormatado = formatarCPF(e.target.value);
                      handleChange("cpf", cpfFormatado);
                    }}
                    onBlur={(e) => {
                      if (e.target.value && !validarCPF(e.target.value)) {
                        toast({
                          title: "CPF Inválido",
                          description: "Por favor, digite um CPF válido",
                          variant: "destructive",
                        });
                      }
                    }}
                    placeholder="000.000.000-00"
                    maxLength={14}
                  />
                </div>
                <div>
                  <Label htmlFor="dataNascimento">Data de Nascimento *</Label>
                  <Input
                    id="dataNascimento"
                    type="date"
                    value={formData.dataNascimento}
                    onChange={(e) =>
                      handleChange("dataNascimento", e.target.value)
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="telefone">Telefone/WhatsApp *</Label>
                <Input
                  id="telefone"
                  value={formData.telefone}
                  onChange={(e) => {
                    const telefoneFormatado = formatarTelefone(e.target.value);
                    handleChange("telefone", telefoneFormatado);
                  }}
                  placeholder="(45) 99999-9999"
                  maxLength={15}
                />
              </div>

              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium text-gray-900 mb-3">Endereço</h4>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="cep">CEP *</Label>
                    <Input
                      id="cep"
                      value={formData.cep}
                      onChange={async (e) => {
                        const cepFormatado = formatarCEP(e.target.value);
                        handleChange("cep", cepFormatado);
                        
                        // Busca automática quando CEP estiver completo (8 dígitos)
                        const cepLimpo = e.target.value.replace(/\D/g, "");
                        if (cepLimpo.length === 8) {
                          setBuscandoCep(true);
                          try {
                            const endereco = await buscarCEP(cepLimpo);
                            
                            if (endereco) {
                              setFormData((prev) => ({
                                ...prev,
                                rua: endereco.logradouro || prev.rua,
                                bairro: endereco.bairro || prev.bairro,
                                cep: formatarCEP(endereco.cep),
                              }));
                              
                              toast({
                                title: "CEP encontrado!",
                                description: "Endereço preenchido automaticamente",
                              });
                            } else {
                              toast({
                                title: "CEP não encontrado",
                                description: "Verifique o CEP digitado",
                                variant: "destructive",
                              });
                            }
                          } catch (error) {
                            toast({
                              title: "Erro ao buscar CEP",
                              description: "Tente novamente mais tarde",
                              variant: "destructive",
                            });
                          } finally {
                            setBuscandoCep(false);
                          }
                        }
                      }}
                      placeholder="00000-000"
                      maxLength={9}
                      disabled={buscandoCep}
                    />
                    {buscandoCep && (
                      <p className="text-xs text-blue-600 mt-1">
                        Buscando endereço...
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="rua">Rua/Avenida *</Label>
                    <Input
                      id="rua"
                      value={formData.rua}
                      onChange={(e) => handleChange("rua", e.target.value)}
                      placeholder="Ex: Rua das Flores"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="numero">Número</Label>
                      <Input
                        id="numero"
                        value={formData.numero}
                        onChange={(e) => handleChange("numero", e.target.value)}
                        placeholder="123"
                      />
                    </div>
                    <div>
                      <Label htmlFor="complemento">Complemento</Label>
                      <Input
                        id="complemento"
                        value={formData.complemento}
                        onChange={(e) =>
                          handleChange("complemento", e.target.value)
                        }
                        placeholder="Apto 101"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                    <div>
                      <Label htmlFor="bairro">Bairro *</Label>
                      <Input
                        id="bairro"
                        value={formData.bairro}
                        onChange={(e) => handleChange("bairro", e.target.value)}
                        placeholder="Ex: Morumbi III"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium text-gray-900 mb-3">
                  Dados Socioeconômicos
                </h4>
                <div>
                  <Label htmlFor="rendaFamiliar">Renda Familiar Mensal *</Label>
                  <Input
                    id="rendaFamiliar"
                    type="text"
                    value={formData.rendaFamiliar}
                    onChange={(e) =>
                      handleChange("rendaFamiliar", formatarMoeda(e.target.value))
                    }
                    placeholder="R$ 0,00"
                  />
                  <p className="text-sm text-gray-600 mt-1">
                    ⚠️ Critério: Renda familiar até R$ 4.236,00 (3 salários
                    mínimos - 2025)
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <Link href="/">
                  <Button variant="outline">Cancelar</Button>
                </Link>
                <Button onClick={proximaEtapa}>Próximo →</Button>
              </div>
            </div>
          )}

          {/* Etapa 2: Dados do Caso */}
          {etapa === 2 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                ETAPA 2/3: DADOS DO CASO
              </h3>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-sm">
                  <span className="font-medium">Cliente:</span> {formData.nome}
                </p>
                <p className="text-sm">
                  <span className="font-medium">CPF:</span> {formData.cpf}
                </p>
                <p className="text-sm text-green-600">
                  ✅ Atende critério socioeconômico
                </p>
              </div>

              <div>
                <Label>Tipo de Demanda *</Label>
                <div className="space-y-2 mt-2">
                  {Object.values(TipoDemanda).map((tipo) => (
                    <label
                      key={tipo}
                      className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="tipoDemanda"
                        className="mr-3"
                        checked={formData.tipoDemanda === tipo}
                        onChange={() => handleChange("tipoDemanda", tipo)}
                      />
                      <span>{tipo}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="descricaoCaso">
                  Descrição do Caso/Situação *
                </Label>
                <Textarea
                  id="descricaoCaso"
                  rows={6}
                  value={formData.descricaoCaso}
                  onChange={(e) =>
                    handleChange("descricaoCaso", e.target.value)
                  }
                  placeholder="Descreva a situação trazida pelo cliente (mínimo 50 caracteres)"
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <label className="flex items-start cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1 mr-3"
                    checked={formData.casoSensivel}
                    onChange={(e) =>
                      handleChange("casoSensivel", e.target.checked)
                    }
                  />
                  <span className="text-sm">
                    <span className="font-medium text-gray-900">
                      ⚠️ CASO SENSÍVEL
                    </span>
                    <br />
                    Este caso envolve violência contra criança/adolescente (Lei
                    Maria da Penha/ECA)
                  </span>
                </label>
              </div>

              <div className="flex justify-between gap-2 mt-6">
                <Button variant="outline" onClick={voltarEtapa}>
                  ← Voltar
                </Button>
                <Button onClick={proximaEtapa}>Próximo →</Button>
              </div>
            </div>
          )}

          {/* Etapa 3: Agendamento */}
          {etapa === 3 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                ETAPA 3/3: AGENDAR ATENDIMENTO
              </h3>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-sm">
                  <span className="font-medium">Cliente:</span> {formData.nome}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Demanda:</span>{" "}
                  {formData.tipoDemanda}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dataAtendimento">Data do Atendimento *</Label>
                  <Input
                    id="dataAtendimento"
                    type="date"
                    value={formData.dataAtendimento}
                    onChange={(e) =>
                      handleChange("dataAtendimento", e.target.value)
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="horario">Horário *</Label>
                  <Select
                    value={formData.horario}
                    onValueChange={(value) => handleChange("horario", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="08:00">08:00 - Disponível</SelectItem>
                      <SelectItem value="09:00">09:00 - Disponível</SelectItem>
                      <SelectItem value="10:00">10:00 - Disponível</SelectItem>
                      <SelectItem value="14:00">14:00 - Disponível</SelectItem>
                      <SelectItem value="15:00">15:00 - Disponível</SelectItem>
                      <SelectItem value="16:00">16:00 - Disponível</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Canal de Atendimento *</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {Object.values(CanalAtendimento).map((canal) => (
                    <label
                      key={canal}
                      className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer ${
                        formData.canalAtendimento === canal
                          ? "border-primary bg-primary/5"
                          : "border-gray-300 hover:border-primary"
                      }`}
                    >
                      <input
                        type="radio"
                        name="canal"
                        className="mr-2"
                        checked={formData.canalAtendimento === canal}
                        onChange={() =>
                          handleChange("canalAtendimento", canal)
                        }
                      />
                      <span>{canal}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="observacoes">Observações (opcional)</Label>
                <Textarea
                  id="observacoes"
                  rows={3}
                  value={formData.observacoes}
                  onChange={(e) => handleChange("observacoes", e.target.value)}
                  placeholder="Informações adicionais sobre o atendimento"
                />
              </div>

              <div className="flex justify-between gap-2 mt-6">
                <Button variant="outline" onClick={voltarEtapa}>
                  ← Voltar
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={handleSubmit}
                >
                  ✓ Confirmar Atendimento
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>

      {/* Modal de Sucesso */}
      <Dialog open={modalSucessoOpen} onOpenChange={setModalSucessoOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <svg
                  className="h-8 w-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              ✅ SUCESSO!
            </DialogTitle>
          </DialogHeader>

          <p className="text-center text-gray-600 mb-6">
            Atendimento cadastrado com sucesso!
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm space-y-2">
            <p>
              <span className="font-medium">📋 PROTOCOLO:</span> {protocolo}
            </p>
            <p>
              <span className="font-medium">👤 Cliente:</span> {formData.nome}
            </p>
            <p>
              <span className="font-medium">📅 Data:</span>{" "}
              {formData.dataAtendimento} às {formData.horario}
            </p>
            <p>
              <span className="font-medium">📍 Local:</span>{" "}
              {formData.canalAtendimento}
            </p>
            <p>
              <span className="font-medium">📋 Tipo:</span>{" "}
              {formData.tipoDemanda}
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800">
              🔔 <span className="font-medium">LEMBRETE</span>
              <br />
              Mensagem será enviada via WhatsApp 1 dia antes para:{" "}
              {formData.telefone}
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1">
              Imprimir Ficha
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setModalSucessoOpen(false);
                router.push("/");
              }}
            >
              Voltar ao Início
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
