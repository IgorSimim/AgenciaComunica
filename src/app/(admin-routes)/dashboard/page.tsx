'use client'
import React, { useEffect, useState } from 'react'
import { Chart } from 'react-google-charts'
import { useForm } from 'react-hook-form'
import { DashboardType } from '@/app/types/index'
import { Building2, CircleAlert, LoaderCircle, UsersRound } from 'lucide-react'

const colorPalette = [
  '#FF5733', '#33FF57', '#3357FF', '#F1C40F', '#8E44AD',
  '#E74C3C', '#3498DB', '#1ABC9C', '#9B59B6', '#E67E22',
  '#16A085', '#C0392B', '#2980B9', '#27AE60', '#D35400'
]

type DashboardStatus = 'loading' | 'ready' | 'error'

function DashboardChartMessage({
  icon,
  title,
  description,
  isError = false,
}: {
  icon: React.ReactNode
  title: string
  description: string
  isError?: boolean
}) {
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center ${
        isError ? 'border-red-200 bg-red-50/60' : 'border-yellow-200 bg-yellow-50/60'
      }`}
    >
      <div className={`mb-4 rounded-full p-4 ${isError ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
        {icon}
      </div>
      <p className="text-lg font-semibold text-gray-800">{title}</p>
      <p className="mt-2 max-w-md text-sm leading-6 text-gray-600">{description}</p>
    </div>
  )
}

const Home: React.FC = () => {
  const [dadosEmpresas, setDadosEmpresas] = useState<(string | number)[][]>([['Área de Atuação', 'Empresas']])
  const [dadosFuncionarios, setDadosFuncionarios] = useState<(string | number)[][]>([['Área de Atuação', 'Funcionários']])
  const [coresEmpresas, setCoresEmpresas] = useState<string[]>([])
  const [coresFuncionarios, setCoresFuncionarios] = useState<string[]>([])
  const [geral, setGeral] = useState<DashboardType>({ empresas: 0, funcionarios: 0, servicos: 0 })
  const [maxEmpresas, setMaxEmpresas] = useState<number>(0)
  const [dashboardStatus, setDashboardStatus] = useState<DashboardStatus>('loading')
  const [retryCount, setRetryCount] = useState(0)
  const { setFocus } = useForm()

  useEffect(() => {
    let active = true

    async function getDadosGerais() {
      setDashboardStatus('loading')

      try {
        const [empresasRes, funcionariosRes, servicosRes] = await Promise.all([
          fetch('/api/empresa'),
          fetch('/api/funcionario'),
          fetch('/api/servico')
        ])

        if (!empresasRes.ok || !funcionariosRes.ok || !servicosRes.ok) {
          throw new Error('Uma ou mais APIs do dashboard retornaram erro.')
        }

        const [empresas, funcionarios, servicosData] = await Promise.all([
          empresasRes.json(),
          funcionariosRes.json(),
          servicosRes.json()
        ])

        if (
          !Array.isArray(empresas)
          || !Array.isArray(funcionarios)
          || !Array.isArray(servicosData?.servicos)
        ) {
          throw new Error('As APIs do dashboard retornaram dados em formato inválido.')
        }

        if (!active) return

        setGeral({
          empresas: empresas.filter(e => e.ativa !== false).length,
          funcionarios: funcionarios.length,
          servicos: servicosData.servicos.length
        })

        const empresasAtivas = empresas.filter(e => e.ativa !== false)
        const setorCount = empresasAtivas.reduce((acc, emp) => {
          acc[emp.setor] = (acc[emp.setor] || 0) + 1
          return acc
        }, {})

        const dadosEmpresasFormatted: (string | number)[][] = [['Setor', 'Empresas']]
        const coresEmp: string[] = []
        let maxCount = 0
        Object.entries(setorCount).forEach(([setor, count], index) => {
          dadosEmpresasFormatted.push([setor, count as number])
          coresEmp.push(colorPalette[index % colorPalette.length])
          if (count as number > maxCount) maxCount = count as number
        })
        setDadosEmpresas(dadosEmpresasFormatted)
        setCoresEmpresas(coresEmp)
        setMaxEmpresas(maxCount + 1)

        const cargoCount = funcionarios.reduce((acc, func) => {
          acc[func.cargo] = (acc[func.cargo] || 0) + 1
          return acc
        }, {})

        const dadosFuncionariosFormatted: (string | number)[][] = [['Cargo', 'Funcionários']]
        const coresFunc: string[] = []
        Object.entries(cargoCount).forEach(([cargo, count], index) => {
          dadosFuncionariosFormatted.push([cargo, count as number])
          coresFunc.push(colorPalette[index % colorPalette.length])
        })
        setDadosFuncionarios(dadosFuncionariosFormatted)
        setCoresFuncionarios(coresFunc)
        setDashboardStatus('ready')

      } catch (error) {
        console.error('Erro ao buscar dados:', error)
        if (active) setDashboardStatus('error')
      }
    }

    getDadosGerais()
    setFocus('nome')
    return () => {
      active = false
    }
  }, [retryCount, setFocus])

  return (
    <div className="p-6">
      <h2 className="text-4xl font-extrabold text-gray-800 mb-6 text-center">Visão geral do sistema</h2>

      {dashboardStatus === 'error' && (
        <div className="mb-6 flex flex-col gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Não foi possível carregar os dados do painel.</p>
              <p className="mt-1 text-sm">Verifique sua conexão e tente novamente.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRetryCount(count => count + 1)}
            className="rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            Tentar novamente
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="shadow-lg p-6 rounded-lg border border-green-200 bg-green-50 text-center">
          <h3 className="text-5xl font-bold text-green-600">{dashboardStatus === 'ready' ? geral.servicos : '—'}</h3>
          <p className="text-lg font-medium mt-2">Serviços oferecidos</p>
        </div>
        <div className="shadow-lg p-6 rounded-lg border border-blue-200 bg-blue-50 text-center">
          <h3 className="text-5xl font-bold text-blue-600">{dashboardStatus === 'ready' ? geral.empresas : '—'}</h3>
          <p className="text-lg font-medium mt-2">Empresas ativas</p>
        </div>
        <div className="shadow-lg p-6 rounded-lg border border-red-200 bg-red-50 text-center">
          <h3 className="text-5xl font-bold text-red-600">{dashboardStatus === 'ready' ? geral.funcionarios : '—'}</h3>
          <p className="text-lg font-medium mt-2">Funcionários ativos</p>
        </div>
      </div>

      <h3 className="text-2xl font-bold text-gray-700 mt-6 mb-4 text-center">Distribuição das empresas por área de atuação</h3>
      <div className="shadow-lg p-4 rounded-lg border border-gray-200 bg-white">
        {dashboardStatus === 'loading' ? (
          <DashboardChartMessage
            icon={<LoaderCircle className="h-7 w-7 animate-spin" aria-hidden="true" />}
            title="Carregando dados..."
            description="Estamos preparando a distribuição das empresas."
          />
        ) : dashboardStatus === 'error' ? (
          <DashboardChartMessage
            icon={<CircleAlert className="h-7 w-7" aria-hidden="true" />}
            title="Dados indisponíveis"
            description="Tente novamente para carregar este gráfico."
            isError
          />
        ) : dadosEmpresas.length === 1 ? (
          <DashboardChartMessage
            icon={<Building2 className="h-7 w-7" aria-hidden="true" />}
            title="Ainda não há empresas cadastradas"
            description="Cadastre uma empresa para visualizar a distribuição por área de atuação."
          />
        ) : (
          <Chart
            chartType="ColumnChart"
            width="100%"
            height="400px"
            data={dadosEmpresas}
            options={{
              title: 'Distribuição das empresas por setor',
              chartArea: { width: '80%', height: '70%' },
              hAxis: {
                title: 'Setor',
                textStyle: { fontSize: 14 }
              },
              vAxis: {
                title: 'Número de empresas',
                textStyle: { fontSize: 14 },
                format: '0',
                minValue: 0,
                maxValue: maxEmpresas
              },
              legend: { position: 'none' },
              colors: coresEmpresas,
            }}
          />
        )}
      </div>

      <h3 className="text-2xl font-bold text-gray-700 mt-6 mb-4 text-center">Distribuição dos funcionários por área de atuação</h3>
      <div className="shadow-lg p-4 rounded-lg border border-gray-200 bg-white">
        {dashboardStatus === 'loading' ? (
          <DashboardChartMessage
            icon={<LoaderCircle className="h-7 w-7 animate-spin" aria-hidden="true" />}
            title="Carregando dados..."
            description="Estamos preparando a distribuição dos funcionários."
          />
        ) : dashboardStatus === 'error' ? (
          <DashboardChartMessage
            icon={<CircleAlert className="h-7 w-7" aria-hidden="true" />}
            title="Dados indisponíveis"
            description="Tente novamente para carregar este gráfico."
            isError
          />
        ) : dadosFuncionarios.length === 1 ? (
          <DashboardChartMessage
            icon={<UsersRound className="h-7 w-7" aria-hidden="true" />}
            title="Ainda não há funcionários cadastrados"
            description="Cadastre funcionários para visualizar a distribuição por cargo."
          />
        ) : (
          <Chart
            chartType="PieChart"
            width="100%"
            height="400px"
            data={dadosFuncionarios}
            options={{
              title: 'Distribuição dos funcionários por cargo',
              chartArea: { width: '90%', height: '70%' },
              pieHole: 0.4,
              is3D: false,
              legend: { position: 'bottom' },
              colors: coresFuncionarios,
            }}
          />
        )}
      </div>
    </div>
  );
}

export default Home