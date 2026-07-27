import { formatCurrency } from '@/lib/utils'

export function DonutChart({ data, total }) {
  const size = 160
  const cx = size / 2
  const cy = size / 2
  const r = 58
  const circ = 2 * Math.PI * r
  const gap = 2

  let cumulative = 0
  const segments = data.map(d => {
    const pct = total > 0 ? d.value / total : 0
    const dash = Math.max(0, pct * circ - gap)
    const seg = { ...d, dash, offset: -cumulative * circ }
    cumulative += pct
    return seg
  })

  return (
    <div className="flex items-center gap-4">
      {/* Donut */}
      <div className="relative shrink-0">
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {segments.map((s, i) => (
            <circle
              key={i}
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={20}
              strokeDasharray={`${s.dash} ${circ - s.dash}`}
              strokeDashoffset={s.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-slate-400">Total</span>
          <span className="text-sm font-bold text-white leading-tight">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Legenda */}
      <div className="flex flex-col gap-2 min-w-0 flex-1">
        {data.map((d, i) => (
          <div key={i} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
              <span className="text-xs text-slate-400 truncate">{d.label}</span>
              <span className="text-xs text-slate-500">{total > 0 ? Math.round(d.value / total * 100) : 0}%</span>
            </div>
            <span className="text-xs font-semibold text-slate-300 tabular-nums shrink-0">{formatCurrency(d.value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
