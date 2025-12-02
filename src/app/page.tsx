"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/StatCard";
import { AtendimentoCard } from "@/components/AtendimentoCard";
import { DetalhesAtendimentoModal } from "@/components/DetalhesAtendimentoModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Clock, BarChart3, Plus } from "lucide-react";
import Link from "next/link";
import {
  obterAtendimentosProximos,
  obterEstatisticasDashboard,
  marcarAtendimentoComoRealizado,
} from "@/lib/actions/atendimentos";
import { Atendimento } from "@/lib/types";

export default function Dashboard() {
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [estatisticas, setEstatisticas] = useState({ hoje: 0, semana: 0, mes: 0 });
  const [atendimentoSelecionado, setAtendimentoSelecionado] = useState<Atendimento | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    const [atendimentosData, estatisticasData] = await Promise.all([
      obterAtendimentosProximos(),
      obterEstatisticasDashboard(),
    ]);

    setAtendimentos(atendimentosData);
    setEstatisticas(estatisticasData);
  }

  const handleVerDetalhes = (atendimento: Atendimento) => {
    setAtendimentoSelecionado(atendimento);
    setModalOpen(true);
  };

  const handleMarcarRealizado = async (id: string) => {
    const result = await marcarAtendimentoComoRealizado(id);

    toast({
      title: "✅ Sucesso!",
      description: result.message,
    });

    // Atualizar lista
    carregarDados();
  };

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="mb-8 animate-in fade-in duration-500">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            📊 Resumo de Hoje
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Hoje" value={estatisticas.hoje} icon={Calendar} />
            <StatCard label="Semana" value={estatisticas.semana} icon={Clock} />
            <StatCard label="Mês" value={estatisticas.mes} icon={BarChart3} />
          </div>
        </div>

        {/* Próximos Atendimentos */}
        <Card className="mb-8 animate-in fade-in duration-500 delay-100">
          <CardHeader className="border-b">
            <CardTitle>⏰ Próximos Atendimentos</CardTitle>
          </CardHeader>
          <div className="divide-y">
            {atendimentos.length > 0 ? (
              atendimentos.map((atendimento) => (
                <AtendimentoCard
                  key={atendimento.id}
                  atendimento={atendimento}
                  onVerDetalhes={handleVerDetalhes}
                  onMarcarRealizado={handleMarcarRealizado}
                />
              ))
            ) : (
              <CardContent className="p-6 text-center text-gray-500">
                Nenhum atendimento agendado
              </CardContent>
            )}
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in duration-500 delay-200">
          <Link href="/novo">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="bg-primary rounded-lg p-3">
                  <Plus className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    Novo Atendimento
                  </p>
                  <p className="text-sm text-gray-600">
                    Cadastrar cliente e agendar
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/agenda">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="bg-purple-600 rounded-lg p-3">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Ver Agenda</p>
                  <p className="text-sm text-gray-600">
                    Calendário de atendimentos
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/relatorios">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="bg-orange-500 rounded-lg p-3">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Relatórios</p>
                  <p className="text-sm text-gray-600">Estatísticas mensais</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </main>

      <DetalhesAtendimentoModal
        atendimento={atendimentoSelecionado}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onMarcarRealizado={handleMarcarRealizado}
      />
    </>
  );
}
