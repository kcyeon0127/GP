import { useMemo } from 'react'
import { quarterOutlook } from '../../engine.ts'
import { business, dayLabel, won } from '../../data.ts'

// 분기(13주) 전망: 주마다 "그 주 최저 잔액"을 범위 막대로 보여 준다.
// 1~4주는 확정 일정 위주라 범위가 좁고, 먼 주일수록 매출 변동을 넣어 범위가 넓어진다.
export default function QuarterOutlook({ compact = false }: { compact?: boolean }) {
  const { weeks } = useMemo(() => quarterOutlook(), [])
  const lo = Math.min(0, ...weeks.map((w) => w.low))
  const hi = Math.max(...weeks.map((w) => w.high))
  const W = compact ? 340 : 900
  const rowH = compact ? 22 : 24
  const L = compact ? 64 : 92
  const R = 10
  const H = weeks.length * rowH + 26
  const x = (v: number) => L + ((v - lo) / (hi - lo || 1)) * (W - L - R)
  const worst = weeks.reduce((m, w) => (w.mid < m.mid ? w : m), weeks[0])
  const shortWeeks = weeks.filter((w) => w.low < business.minBalance)
  const far = weeks.slice(4)
  const farLow = Math.min(...far.map((w) => w.low))
  const farHigh = Math.max(...far.map((w) => w.high))
  return (
    <div className="quarter">
      <p className="sub">
        {shortWeeks.length
          ? <>13주 중 <b className="bad">{shortWeeks.length}주</b>에 잔액이 0원 아래로 갈 수 있어요. 가장 낮은 주는 {worst.week}주차({dayLabel(worst.from)}~)예요.</>
          : <>13주 안에 잔액이 0원 아래로 갈 가능성은 낮아요.</>}{' '}
        5~13주는 매출 변동을 넣어 <b className="num">{won(farLow)}~{won(farHigh)}</b> 범위로 봐요.
      </p>
      <svg className="chart qchart" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`13주 주별 최저 잔액 범위. 가장 낮은 주는 ${worst.week}주차 ${won(worst.mid)}.`}>
        <line x1={x(0)} x2={x(0)} y1={4} y2={H - 22} stroke="var(--red)" strokeDasharray="2 3" />
        <text x={x(0)} y={H - 6} textAnchor="middle">0원</text>
        <text x={W - R} y={H - 6} textAnchor="end">{won(hi)}</text>
        {weeks.map((w, i) => {
          const y = 8 + i * rowH
          const bad = w.low < business.minBalance
          return (
            <g key={w.week}>
              {i === 4 && <line x1={4} x2={W - R} y1={y - 4} y2={y - 4} className="grid" />}
              <text x={4} y={y + 10}>{compact ? `${w.week}주` : `${w.week}주 ${dayLabel(w.from)}`}</text>
              <rect x={x(w.low)} y={y + 1} width={Math.max(3, x(w.high) - x(w.low))} height={rowH - 10} rx={4} fill={bad ? 'var(--red)' : 'var(--band)'} opacity={i < 4 ? 0.55 : 0.28} />
              <circle cx={x(w.mid)} cy={y + 1 + (rowH - 10) / 2} r={3.5} fill={bad ? 'var(--red)' : 'var(--band)'} />
            </g>
          )
        })}
      </svg>
      <p className="legend"><span><i style={{ background: 'var(--band)', opacity: 0.55 }} />1~4주 상세 예측</span><span><i style={{ background: 'var(--band)', opacity: 0.28 }} />5~13주 범위 전망</span><span>점: 보통일 때</span></p>
    </div>
  )
}
