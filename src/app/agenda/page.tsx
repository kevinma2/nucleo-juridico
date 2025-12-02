"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { obterAtendimentosPorData } from "@/lib/actions/agenda";
import { Atendimento, StatusAtendimento } from "@/lib/types";
import { format, startOfWeek, addDays, addWeeks, subWeeks, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale/pt-BR";

export default function Agenda() {
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [dataSelecionada, setDataSelecionada] = useState(new Date());
  const [semanaAtual, setSemanaAtual] = useState(new Date());

  useEffect(() => {
    carregarAtendimentos();
  }, [dataSelecionada]);

  async function carregarAtendimentos() {
    const data = await obterAtendimentosPorData(dataSelecionada);
    setAtendimentos(data);
  }

  // Gera os 7 dias da semana atual
  const diasSemana = Array.from({ length: 7 }, (_, i) => {
    const dia = addDays(startOfWeek(semanaAtual, { locale: ptBR }), i);
    return {
      dia: format(dia, "EEE", { locale: ptBR }).toUpperCase(),
      numero: parseInt(format(dia, "d")),
      data: dia,
      atual: isSameDay(dia, dataSelecionada),
    };
  });

  function proximaSemana() {
    setSemanaAtual(addWeeks(semanaAtual, 1));
  }

  function semanaAnterior() {
    setSemanaAtual(subWeeks(semanaAtual, 1));
  }

  function selecionarDia(data: Date) {
    setDataSelecionada(data);
  }

  const getStatusColor = (status: StatusAtendimento) => {
    switch (status) {
      case StatusAtendimento.AGENDADO:
        return "border-green-500";
      case StatusAtendimento.REALIZADO:
        return "border-blue-500";
      case StatusAtendimento.NAO_COMPARECEU:
        return "border-red-500";
      case StatusAtendimento.REAGENDADO:
        return "border-yellow-500";
      default:
        return "border-gray-500";
    }
  };

  const getStatusBadge = (status: StatusAtendimento) => {
    switch (status) {
      case StatusAtendimento.AGENDADO:
        return <Badge className="bg-green-100 text-green-800">Agendado</Badge>;
      case StatusAtendimento.REALIZADO:
        return <Badge className="bg-blue-100 text-blue-800">Realizado</Badge>;
      case StatusAtendimento.NAO_COMPARECEU:
        return <Badge className="bg-red-100 text-red-800">Não compareceu</Badge>;
      case StatusAtendimento.REAGENDADO:
        return <Badge className="bg-yellow-100 text-yellow-800">Reagendado</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
          </Link>
          <Link href="/novo">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Novo Atendimento
            </Button>
          </Link>
        </div>

        <Card className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              📅 Agenda de Atendimentos
            </h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={semanaAnterior}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <span className="font-medium">
                {format(diasSemana[0].data, "dd/MM", { locale: ptBR })} a{" "}
                {format(diasSemana[6].data, "dd/MM/yyyy", { locale: ptBR })}
              </span>
              <Button variant="outline" size="icon" onClick={proximaSemana}>
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Calendário Semanal */}
          <div className="grid grid-cols-7 gap-2 mb-8">
            {diasSemana.map((dia, index) => (
              <button
                key={index}
                onClick={() => selecionarDia(dia.data)}
                className={`text-center p-4 rounded-lg transition-colors ${
                  dia.atual
                    ? "bg-primary text-white"
                    : "bg-gray-50 hover:bg-gray-100"
                }`}
              >
                <p className={`text-xs mb-1 ${dia.atual ? "" : "text-gray-600"}`}>
                  {dia.dia}
                </p>
                <p className="text-2xl font-bold">{dia.numero}</p>
              </button>
            ))}
          </div>

          {/* Lista de Atendimentos do Dia */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {format(dataSelecionada, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </h3>
            <div className="space-y-3">
              {atendimentos.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Nenhum atendimento agendado para este dia
                </p>
              ) : (
                atendimentos.map((atendimento) => (
                  <div
                    key={atendimento.id}
                    className={`border-l-4 ${getStatusColor(
                      atendimento.status
                    )} bg-gray-50 p-4 rounded-lg`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-bold text-lg">
                            {atendimento.horario}
                          </span>
                          {getStatusBadge(atendimento.status)}
                        </div>
                        <p className="font-medium text-gray-900">
                          {atendimento.cliente?.nome}
                        </p>
                        <p className="text-sm text-gray-600">
                          📋 {atendimento.tipoDemanda} | 📍{" "}
                          {atendimento.cliente?.endereco.bairro}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          Detalhes
                        </Button>
                        {atendimento.status === StatusAtendimento.AGENDADO && (
                          <>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Realizado
                            </Button>
                            <Button size="sm" variant="destructive">
                              Faltou
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Legenda */}
          <div className="mt-8 pt-6 border-t">
            <p className="text-sm font-medium text-gray-700 mb-2">Legenda:</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                Agendado
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                Realizado
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                Não compareceu
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                Reagendado
              </span>
            </div>
          </div>
        </Card>
      </main>
    </>
  );
}
