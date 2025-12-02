"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale/pt-BR";
import { Atendimento } from "@/lib/types";
import { Clock, MapPin, FileText } from "lucide-react";

interface AtendimentoCardProps {
  atendimento: Atendimento;
  onVerDetalhes: (atendimento: Atendimento) => void;
  onMarcarRealizado: (id: string) => void;
}

export function AtendimentoCard({
  atendimento,
  onVerDetalhes,
  onMarcarRealizado,
}: AtendimentoCardProps) {
  const isHoje = format(atendimento.dataAtendimento, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors border-b last:border-b-0">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex-1 min-w-[250px]">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Clock className="h-5 w-5" />
              {atendimento.horario}
            </div>
            <Badge variant={isHoje ? "default" : "secondary"}>
              {isHoje ? "Hoje" : format(atendimento.dataAtendimento, "dd/MM/yyyy", { locale: ptBR })}
            </Badge>
          </div>
          <p className="text-lg font-medium text-gray-900 mb-1">
            {atendimento.cliente?.nome}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              {atendimento.tipoDemanda}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {atendimento.cliente?.endereco.bairro}
            </span>
            {atendimento.casoSensivel && (
              <span className="text-red-600 font-medium">🔴 Caso sensível</span>
            )}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onVerDetalhes(atendimento)}
          >
            Ver Detalhes
          </Button>
          <Button
            size="sm"
            className="bg-green-600 hover:bg-green-700"
            onClick={() => onMarcarRealizado(atendimento.id)}
          >
            Marcar como Realizado
          </Button>
        </div>
      </div>
    </div>
  );
}
