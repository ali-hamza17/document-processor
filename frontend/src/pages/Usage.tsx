import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart2, FileText, Zap } from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { getUsage } from '@/lib/api'

export default function Usage() {
  const [days, setDays] = useState(30)

  const { data, isLoading } = useQuery({
    queryKey: ['usage', days],
    queryFn: () => getUsage(days),
  })

  const statCard = (icon: React.ReactNode, label: string, value: string | number) => (
    <div className="card p-5">
      <div className="flex items-center gap-3 mb-1">
        <div className="text-gray-500">{icon}</div>
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  )

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Usage</h1>
          <p className="text-sm text-gray-400 mt-1">Processing activity for your organization</p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="input w-auto"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 mb-8">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-8 bg-gray-800 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-4 mb-8">
            {statCard(<Zap className="w-4 h-4" />, 'Total events', data.total_events)}
            {statCard(<FileText className="w-4 h-4" />, 'Pages processed', data.total_pages_processed)}
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-medium text-gray-400 mb-5 flex items-center gap-2">
              <BarChart2 className="w-4 h-4" />
              Daily pages processed
            </h2>
            {data.daily.length === 0 ? (
              <p className="text-sm text-gray-600 text-center py-8">No data for this period</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={data.daily} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pages" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#6b7280' }}
                    tickFormatter={(v) => new Date(v).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} />
                  <Tooltip
                    contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8 }}
                    labelStyle={{ color: '#9ca3af', fontSize: 12 }}
                    itemStyle={{ color: '#a5b4fc', fontSize: 12 }}
                    formatter={(v) => [v, 'Pages']}
                    labelFormatter={(l) => new Date(l).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                  />
                  <Area
                    type="monotone"
                    dataKey="pages"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fill="url(#pages)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      ) : null}
    </div>
  )
}
