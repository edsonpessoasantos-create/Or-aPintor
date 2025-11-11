'use client'

import { useState, useEffect } from 'react'
import { Calculator, Home, Palette, DollarSign, Save, FileText, Plus, Minus } from 'lucide-react'

interface OrcamentoData {
  nomeCliente: string
  endereco: string
  telefone: string
  email: string
  areaParede: number
  areaTeto: number
  numPortas: number
  numJanelas: number
  tipoTinta: string
  qualidadeTinta: string
  incluirMaoObra: boolean
  observacoes: string
}

interface OrcamentoCalculado {
  custoTinta: number
  custoMaoObra: number
  custoMateriais: number
  custoTotal: number
  litrosTinta: number
}

const tiposTinta = [
  { value: 'latex', label: 'Tinta Látex', preco: 45 },
  { value: 'acrilica', label: 'Tinta Acrílica', preco: 65 },
  { value: 'esmalte', label: 'Esmalte Sintético', preco: 85 },
  { value: 'textura', label: 'Tinta Texturizada', preco: 120 }
]

const qualidadesTinta = [
  { value: 'economica', label: 'Econômica', multiplicador: 0.8 },
  { value: 'standard', label: 'Standard', multiplicador: 1.0 },
  { value: 'premium', label: 'Premium', multiplicador: 1.4 },
  { value: 'super-premium', label: 'Super Premium', multiplicador: 1.8 }
]

export default function OrcamentoPintura() {
  const [dados, setDados] = useState<OrcamentoData>({
    nomeCliente: '',
    endereco: '',
    telefone: '',
    email: '',
    areaParede: 0,
    areaTeto: 0,
    numPortas: 0,
    numJanelas: 0,
    tipoTinta: 'latex',
    qualidadeTinta: 'standard',
    incluirMaoObra: true,
    observacoes: ''
  })

  const [orcamento, setOrcamento] = useState<OrcamentoCalculado>({
    custoTinta: 0,
    custoMaoObra: 0,
    custoMateriais: 0,
    custoTotal: 0,
    litrosTinta: 0
  })

  const [orcamentosSalvos, setOrcamentosSalvos] = useState<Array<{
    id: string
    data: string
    cliente: string
    total: number
    dados: OrcamentoData
    orcamento: OrcamentoCalculado
  }>>([])

  // Carregar orçamentos salvos do localStorage
  useEffect(() => {
    const salvos = localStorage.getItem('orcamentos-pintura')
    if (salvos) {
      setOrcamentosSalvos(JSON.parse(salvos))
    }
  }, [])

  // Calcular orçamento automaticamente quando dados mudarem
  useEffect(() => {
    calcularOrcamento()
  }, [dados])

  const calcularOrcamento = () => {
    const tipoSelecionado = tiposTinta.find(t => t.value === dados.tipoTinta)
    const qualidadeSelecionada = qualidadesTinta.find(q => q.value === dados.qualidadeTinta)
    
    if (!tipoSelecionado || !qualidadeSelecionada) return

    // Área total a ser pintada (descontando portas e janelas)
    const areaPortas = dados.numPortas * 2.1 * 0.8 // 2.1m x 0.8m por porta
    const areaJanelas = dados.numJanelas * 1.2 * 1.0 // 1.2m x 1.0m por janela
    const areaTotal = dados.areaParede + dados.areaTeto - areaPortas - areaJanelas

    // Cálculo de tinta (1 litro para cada 12m² com 2 demãos)
    const litrosTinta = Math.ceil((areaTotal * 2) / 12)
    const precoTintaBase = tipoSelecionado.preco * qualidadeSelecionada.multiplicador
    const custoTinta = litrosTinta * precoTintaBase

    // Materiais auxiliares (primer, lixa, rolo, pincel, etc.)
    const custoMateriais = areaTotal * 8 // R$ 8 por m²

    // Mão de obra (R$ 25 por m²)
    const custoMaoObra = dados.incluirMaoObra ? areaTotal * 25 : 0

    const custoTotal = custoTinta + custoMateriais + custoMaoObra

    setOrcamento({
      custoTinta,
      custoMaoObra,
      custoMateriais,
      custoTotal,
      litrosTinta
    })
  }

  const salvarOrcamento = () => {
    if (!dados.nomeCliente.trim()) {
      alert('Por favor, informe o nome do cliente')
      return
    }

    const novoOrcamento = {
      id: Date.now().toString(),
      data: new Date().toLocaleDateString('pt-BR'),
      cliente: dados.nomeCliente,
      total: orcamento.custoTotal,
      dados,
      orcamento
    }

    const novosOrcamentos = [...orcamentosSalvos, novoOrcamento]
    setOrcamentosSalvos(novosOrcamentos)
    localStorage.setItem('orcamentos-pintura', JSON.stringify(novosOrcamentos))
    
    alert('Orçamento salvo com sucesso!')
  }

  const limparFormulario = () => {
    setDados({
      nomeCliente: '',
      endereco: '',
      telefone: '',
      email: '',
      areaParede: 0,
      areaTeto: 0,
      numPortas: 0,
      numJanelas: 0,
      tipoTinta: 'latex',
      qualidadeTinta: 'standard',
      incluirMaoObra: true,
      observacoes: ''
    })
  }

  const carregarOrcamento = (orcamentoSalvo: any) => {
    setDados(orcamentoSalvo.dados)
  }

  const excluirOrcamento = (id: string) => {
    const novosOrcamentos = orcamentosSalvos.filter(o => o.id !== id)
    setOrcamentosSalvos(novosOrcamentos)
    localStorage.setItem('orcamentos-pintura', JSON.stringify(novosOrcamentos))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-2xl">
              <Palette className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Orçamento de Pintura
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Calcule orçamentos profissionais de pintura residencial de forma rápida e precisa
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Formulário */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dados do Cliente */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <Home className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl font-bold text-gray-800">Dados do Cliente</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nome do Cliente *
                  </label>
                  <input
                    type="text"
                    value={dados.nomeCliente}
                    onChange={(e) => setDados({...dados, nomeCliente: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Nome completo"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={dados.telefone}
                    onChange={(e) => setDados({...dados, telefone: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="(11) 99999-9999"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={dados.email}
                    onChange={(e) => setDados({...dados, email: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="cliente@email.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Endereço
                  </label>
                  <input
                    type="text"
                    value={dados.endereco}
                    onChange={(e) => setDados({...dados, endereco: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Endereço completo"
                  />
                </div>
              </div>
            </div>

            {/* Medidas */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <Calculator className="w-6 h-6 text-green-600" />
                <h2 className="text-2xl font-bold text-gray-800">Medidas do Ambiente</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Área das Paredes (m²)
                  </label>
                  <input
                    type="number"
                    value={dados.areaParede || ''}
                    onChange={(e) => setDados({...dados, areaParede: Number(e.target.value)})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Área do Teto (m²)
                  </label>
                  <input
                    type="number"
                    value={dados.areaTeto || ''}
                    onChange={(e) => setDados({...dados, areaTeto: Number(e.target.value)})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    placeholder="0"
                    min="0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Número de Portas
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDados({...dados, numPortas: Math.max(0, dados.numPortas - 1)})}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      value={dados.numPortas}
                      onChange={(e) => setDados({...dados, numPortas: Number(e.target.value)})}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-center"
                      min="0"
                    />
                    <button
                      type="button"
                      onClick={() => setDados({...dados, numPortas: dados.numPortas + 1})}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Número de Janelas
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDados({...dados, numJanelas: Math.max(0, dados.numJanelas - 1)})}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      value={dados.numJanelas}
                      onChange={(e) => setDados({...dados, numJanelas: Number(e.target.value)})}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-center"
                      min="0"
                    />
                    <button
                      type="button"
                      onClick={() => setDados({...dados, numJanelas: dados.numJanelas + 1})}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Especificações */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <Palette className="w-6 h-6 text-purple-600" />
                <h2 className="text-2xl font-bold text-gray-800">Especificações</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tipo de Tinta
                  </label>
                  <select
                    value={dados.tipoTinta}
                    onChange={(e) => setDados({...dados, tipoTinta: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  >
                    {tiposTinta.map(tipo => (
                      <option key={tipo.value} value={tipo.value}>
                        {tipo.label} - R$ {tipo.preco}/L
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Qualidade da Tinta
                  </label>
                  <select
                    value={dados.qualidadeTinta}
                    onChange={(e) => setDados({...dados, qualidadeTinta: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  >
                    {qualidadesTinta.map(qualidade => (
                      <option key={qualidade.value} value={qualidade.value}>
                        {qualidade.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="mt-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dados.incluirMaoObra}
                    onChange={(e) => setDados({...dados, incluirMaoObra: e.target.checked})}
                    className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <span className="text-sm font-semibold text-gray-700">
                    Incluir mão de obra (R$ 25/m²)
                  </span>
                </label>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Observações
                </label>
                <textarea
                  value={dados.observacoes}
                  onChange={(e) => setDados({...dados, observacoes: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  rows={3}
                  placeholder="Observações adicionais..."
                />
              </div>
            </div>
          </div>

          {/* Resultado e Orçamentos Salvos */}
          <div className="space-y-6">
            {/* Resultado do Orçamento */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-xl p-6 border border-green-100">
              <div className="flex items-center gap-3 mb-6">
                <DollarSign className="w-6 h-6 text-green-600" />
                <h2 className="text-2xl font-bold text-gray-800">Orçamento</h2>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-green-200">
                  <span className="text-gray-700">Litros de tinta:</span>
                  <span className="font-semibold">{orcamento.litrosTinta}L</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-green-200">
                  <span className="text-gray-700">Custo da tinta:</span>
                  <span className="font-semibold">R$ {orcamento.custoTinta.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-green-200">
                  <span className="text-gray-700">Materiais auxiliares:</span>
                  <span className="font-semibold">R$ {orcamento.custoMateriais.toFixed(2)}</span>
                </div>
                
                {dados.incluirMaoObra && (
                  <div className="flex justify-between items-center py-2 border-b border-green-200">
                    <span className="text-gray-700">Mão de obra:</span>
                    <span className="font-semibold">R$ {orcamento.custoMaoObra.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between items-center py-3 bg-green-100 rounded-xl px-4 mt-4">
                  <span className="text-lg font-bold text-green-800">Total:</span>
                  <span className="text-2xl font-bold text-green-800">
                    R$ {orcamento.custoTotal.toFixed(2)}
                  </span>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={salvarOrcamento}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Salvar
                </button>
                
                <button
                  onClick={limparFormulario}
                  className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold transition-colors"
                >
                  Limpar
                </button>
              </div>
            </div>

            {/* Orçamentos Salvos */}
            {orcamentosSalvos.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <FileText className="w-6 h-6 text-blue-600" />
                  <h2 className="text-2xl font-bold text-gray-800">Orçamentos Salvos</h2>
                </div>
                
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {orcamentosSalvos.map((orcamentoSalvo) => (
                    <div key={orcamentoSalvo.id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-800">{orcamentoSalvo.cliente}</h3>
                          <p className="text-sm text-gray-600">{orcamentoSalvo.data}</p>
                        </div>
                        <span className="text-lg font-bold text-green-600">
                          R$ {orcamentoSalvo.total.toFixed(2)}
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => carregarOrcamento(orcamentoSalvo)}
                          className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                        >
                          Carregar
                        </button>
                        <button
                          onClick={() => excluirOrcamento(orcamentoSalvo.id)}
                          className="px-3 py-2 bg-red-100 text-red-600 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}