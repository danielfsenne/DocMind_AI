'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

const TYPE_LABELS: Record<string, string> = {
  contrato: 'Contrato',
  nota_fiscal: 'Nota Fiscal',
  recibo: 'Recibo',
  rg: 'RG',
  certidao: 'Certidão',
  laudo: 'Laudo',
  outro: 'Outro',
}

interface Props {
  data: Array<{ type: string; count: number }>
}

export function DocumentTypeChart({ data }: Props) {
  const chartData = data.map((d) => ({
    name: TYPE_LABELS[d.type] ?? d.type,
    value: d.count,
  }))

  if (chartData.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
        Nenhum documento classificado ainda
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={chartData} cx="50%" cy="50%" outerRadius={70} dataKey="value">
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => [`${value} docs`, '']} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
