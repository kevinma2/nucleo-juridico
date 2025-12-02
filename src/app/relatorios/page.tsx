"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Download, FileText } from "lucide-react";
import Link from "next/link";
import { obterRelatorioMensal } from "@/lib/actions/relatorios";
import { Relatorio } from "@/lib/types";

export default function Relatorios() {
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null);
  const dataAtual = new Date();
  const [mes, setMes] = useState(String(dataAtual.getMonth() + 1));
  const [ano, setAno] = useState(String(dataAtual.getFullYear()));

  useEffect(() => {
    carregarRelatorio();
  }, [mes, ano]);

  async function carregarRelatorio() {
    const data = await obterRelatorioMensal(parseInt(mes), parseInt(ano));
    setRelatorio(data);
  }

  if (!relatorio) return null;

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
          </Link>
        </div>

        <Card className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            📊 Relatórios e Estatísticas
          </h2>

          {/* Filtros */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mês:
              </label>
              <Select value={mes} onValueChange={setMes}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Selecione o mês" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Janeiro</SelectItem>
                  <SelectItem value="2">Fevereiro</SelectItem>
                  <SelectItem value="3">Março</SelectItem>
                  <SelectItem value="4">Abril</SelectItem>
                  <SelectItem value="5">Maio</SelectItem>
                  <SelectItem value="6">Junho</SelectItem>
                  <SelectItem value="7">Julho</SelectItem>
                  <SelectItem value="8">Agosto</SelectItem>
                  <SelectItem value="9">Setembro</SelectItem>
                  <SelectItem value="10">Outubro</SelectItem>
                  <SelectItem value="11">Novembro</SelectItem>
                  <SelectItem value="12">Dezembro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ano:
              </label>
              <Select value={ano} onValueChange={setAno}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Ano" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2025">2025</SelectItem>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2023">2023</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1"></div>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Baixar PDF
            </Button>
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Baixar Excel
            </Button>
          </div>

          {/* Resumo Geral */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Resumo Geral - {new Date(parseInt(ano), parseInt(mes) - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-blue-600 mb-1">TOTAL</p>
                  <p className="text-4xl font-bold text-blue-900">
                    {relatorio.resumo.total}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-green-600 mb-1">REALIZADOS</p>
                  <p className="text-4xl font-bold text-green-900">
                    {relatorio.resumo.realizados}
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    {relatorio.resumo.percentualRealizados}%
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-red-600 mb-1">FALTARAM</p>
                  <p className="text-4xl font-bold text-red-900">
                    {relatorio.resumo.faltas}
                  </p>
                  <p className="text-xs text-red-700 mt-1">
                    {relatorio.resumo.percentualFaltas}%
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Tipos de Demanda */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              📈 Tipos de Demanda Mais Comuns
            </h3>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="space-y-3">
                {relatorio.demandas.map((demanda, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{demanda.tipo}</span>
                      <span className="text-gray-600">
                        {demanda.quantidade} ({demanda.percentual}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${demanda.percentual}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Faixa Etária */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              👥 Faixa Etária dos Atendidos
            </h3>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="space-y-3">
                {relatorio.faixasEtarias.map((faixa, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{faixa.faixa}</span>
                      <span className="font-medium">{faixa.quantidade}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${faixa.percentual}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Distribuição por Bairro */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              📍 Distribuição por Bairro (Top 5)
            </h3>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="space-y-3">
                {relatorio.bairros.map((bairro, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">
                        {index + 1}. {bairro.bairro}
                      </span>
                      <span className="text-gray-600">
                        {bairro.quantidade} atendimentos
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${bairro.percentual}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Observação LGPD */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              ⚠️ <span className="font-medium">OBSERVAÇÃO:</span> Dados
              anonimizados conforme LGPD. Nomes substituídos por iniciais nos
              exports.
            </p>
          </div>
        </Card>
      </main>
    </>
  );
}
