"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Atendimento } from "@/lib/types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale/pt-BR";

interface DetalhesAtendimentoModalProps {
  atendimento: Atendimento | null;
  open: boolean;
  onClose: () => void;
  onMarcarRealizado: (id: string) => void;
}

export function DetalhesAtendimentoModal({
  atendimento,
  open,
  onClose,
  onMarcarRealizado,
}: DetalhesAtendimentoModalProps) {
  if (!atendimento || !atendimento.cliente) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes do Atendimento</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <p className="text-sm text-gray-600">PROTOCOLO</p>
            <p className="text-lg font-semibold">{atendimento.protocolo}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-2">
              👤 DADOS DO CLIENTE
            </h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <p>
                <span className="font-medium">Nome:</span>{" "}
                {atendimento.cliente.nome}
              </p>
              <p>
                <span className="font-medium">CPF:</span>{" "}
                {atendimento.cliente.cpf}
              </p>
              <p>
                <span className="font-medium">Data Nascimento:</span>{" "}
                {format(atendimento.cliente.dataNascimento, "dd/MM/yyyy", {
                  locale: ptBR,
                })}
              </p>
              <p>
                <span className="font-medium">Telefone:</span>{" "}
                {atendimento.cliente.telefone}
              </p>
              <p>
                <span className="font-medium">Endereço:</span>{" "}
                {atendimento.cliente.endereco.rua}
                {atendimento.cliente.endereco.numero &&
                  `, ${atendimento.cliente.endereco.numero}`}{" "}
                - {atendimento.cliente.endereco.bairro}
              </p>
              <p>
                <span className="font-medium">Renda Familiar:</span> R${" "}
                {atendimento.cliente.rendaFamiliar.toFixed(2)}
              </p>
              {atendimento.cliente.atendecriterio && (
                <p className="text-green-600">✅ Atende critério de atendimento</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-2">
              📋 DADOS DO CASO
            </h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <p>
                <span className="font-medium">Tipo:</span>{" "}
                {atendimento.tipoDemanda}
              </p>
              <p>
                <span className="font-medium">Descrição:</span>
              </p>
              <p className="text-sm text-gray-700">
                {atendimento.descricaoCaso}
              </p>
              {atendimento.casoSensivel && (
                <p className="text-red-600 font-medium">
                  ⚠️ Caso sensível (violência)
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-2">
              📅 AGENDAMENTO
            </h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <p>
                <span className="font-medium">Data:</span>{" "}
                {format(atendimento.dataAtendimento, "dd/MM/yyyy", {
                  locale: ptBR,
                })}
              </p>
              <p>
                <span className="font-medium">Horário:</span>{" "}
                {atendimento.horario}
              </p>
              <p>
                <span className="font-medium">Canal:</span>{" "}
                {atendimento.canalAtendimento}
              </p>
              <p>
                <span className="font-medium">Criado por:</span>{" "}
                {atendimento.criadoPor}
              </p>
              {atendimento.observacoes && (
                <p>
                  <span className="font-medium">Observações:</span>{" "}
                  {atendimento.observacoes}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
            <Button
              variant="default"
              onClick={() => {
                onClose();
              }}
            >
              Editar
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                onMarcarRealizado(atendimento.id);
                onClose();
              }}
            >
              Marcar como Realizado
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
