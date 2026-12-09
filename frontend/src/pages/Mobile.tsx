import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import BalanceChart from '../components/BalanceChart.tsx'
import InputStatus from '../components/assist/InputStatus.tsx'
import Notices from '../components/assist/Notices.tsx'
import PhotoInput from '../components/assist/PhotoInput.tsx'
import QuarterOutlook from '../components/assist/QuarterOutlook.tsx'
import { BIG_SPEND, inputSources, needsInput, notices } from '../assistant.ts'
import { WINDOW, base, signalOf } from '../engine.ts'
import { alertWindowEvents, business, dayLabel, pastBalances, won } from '../data.ts'

// 모바일: 핵심 3개(오늘 자금 경보, 입력 요청·사진 올리기, 다가오는 지출 일정)만 담는다.
// 금융지도·What-if·근거 탐색 같은 상세 분석은 웹에서 본다 (멘토 자문 반영).
const f = base.forecast
const sig = signalOf(f)
const TITLE = { green: '안정', yellow: '주의', red: '위험' } as const

export default function Mobile() {
  const [toast, setToast] = useState(false)
  const [done, setDone] = useState<string[]>([])
  const nav = useNavigate()
  useEffect(() => {
    document.body.classList.add('m-body')
    const a = setTimeout(() => setToast(true), 700)
    const b = setTimeout(() => setToast(false), 5200)
    return () => { document.body.classList.remove('m-body'); clearTimeout(a); clearTimeout(b) }
  }, [])
  const missing = inputSources.filter((s) => needsInput(s) && !done.includes(s.id)).length
  const first = notices[0]
  return (
    <div className="m-app">
      <button type="button" className={`m-toast ${toast ? 'show' : ''}`} onClick={() => { setToast(false); nav('/m') }} aria-hidden={!toast} tabIndex={toast ? 0 : -1}>
        <span className="m-toast-app">머니메이트 · 07:30</span>
        <b>{first.title}</b>
        <span>{first.body}</span>
      </button>
      <header className="m-head">
        <div><b>머니메이트</b><span>{business.name}</span></div>
        <span className="m-date">10월 1일 (목)</span>
      </header>
      <main className="m-main">
        <Routes>
          <Route index element={<Today />} />
          <Route path="input" element={<InputTab done={done} onDone={() => setDone(['P1'])} />} />
          <Route path="plan" element={<PlanTab />} />
        </Routes>
      </main>
      <nav className="m-tabs" aria-label="모바일 메뉴">
        <NavLink to="/m" end><span aria-hidden>●</span>오늘</NavLink>
        <NavLink to="/m/input"><span aria-hidden>📷</span>입력{missing > 0 && <i className="m-badge">{missing}</i>}</NavLink>
        <NavLink to="/m/plan"><span aria-hidden>▦</span>일정</NavLink>
      </nav>
    </div>
  )
}

function Today() {
  return (
    <>
      <section className={`m-signal ${sig.level}`} role="status">
        <span className="m-lamp" aria-hidden />
        <div>
          <span className="m-label">오늘 자금 상태</span>
          <strong>{TITLE[sig.level]}</strong>
          {f.firstShortDay
            ? <p><b>{dayLabel(f.firstShortDay)}</b>부터 잔액 부족 · 최대 <b>{won(-f.minP50)}</b> 모자라요</p>
            : <p>4주 안 부족 예상 없음 · 최저 {won(f.minP50)} ({dayLabel(f.minDay)})</p>}
        </div>
      </section>
      <section className="m-card">
        <div className="m-row"><h2>앞으로 4주 잔액</h2><span className="muted">현재 {won(business.startBalance)}</span></div>
        <BalanceChart base={f} history={pastBalances} width={360} height={190} days={WINDOW} />
      </section>
      <section className="m-card">
        <h2>먼저 알려 드린 것</h2>
        <Notices limit={3} mobile />
      </section>
      <WebMore />
    </>
  )
}

function InputTab({ done, onDone }: { done: string[]; onDone: () => void }) {
  return (
    <>
      <section className="m-card">
        <h2>사진으로 올리기</h2>
        <PhotoInput compact onDone={onDone} />
      </section>
      <section className="m-card">
        <h2>입력 확인</h2>
        <InputStatus done={done} />
      </section>
    </>
  )
}

function PlanTab() {
  const soon = alertWindowEvents.filter((e) => e.direction === 'out' && e.day <= 14).sort((a, b) => a.day - b.day)
  return (
    <>
      <section className="m-card">
        <h2>다가오는 지출 <span className="muted small">2주</span></h2>
        <ul className="m-list">
          {soon.map((e) => {
            const risk = (f.eventRisk[e.id] ?? 0) >= 0.3
            return (
              <li key={e.id} className={risk ? 'risk' : ''}>
                <span className="m-day">{dayLabel(e.day)}</span>
                <span className="m-what">{e.label}{e.amount >= BIG_SPEND && <span className="m-bell">🔔 {dayLabel(Math.max(0, e.day - 3))} 미리 알림</span>}{risk && <span className="m-warn">이날 잔액이 모자랄 수 있어요</span>}</span>
                <b className="num">{won(e.amount)}</b>
              </li>
            )
          })}
        </ul>
      </section>
      <section className="m-card">
        <h2>분기(13주) 전망</h2>
        <QuarterOutlook compact />
      </section>
    </>
  )
}

function WebMore() {
  return (
    <section className="m-card m-web">
      <h2>자세한 분석은 웹에서</h2>
      <p className="muted">왜 모자라는지(금융지도), 이러면 어떻게 될지(시나리오), 근거 찾기는 큰 화면에서 보세요.</p>
      <div className="m-web-links">
        <Link to="/map">원인 보기</Link><Link to="/simulation">시나리오</Link><Link to="/agent">대응안</Link>
      </div>
    </section>
  )
}
