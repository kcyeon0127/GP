import { useState } from 'react'
import { Link } from 'react-router-dom'
import InputStatus from '../components/assist/InputStatus.tsx'
import Notices from '../components/assist/Notices.tsx'
import PhotoInput from '../components/assist/PhotoInput.tsx'
import { defaultPrefs, type NoticePrefs } from '../assistant.ts'
import { won } from '../data.ts'

// 입력·알림: 사진으로 올리기, 입력 누락 체크, 먼저 알려 주는 알림과 맞춤 설정 (멘토 자문 반영)
export default function Inputs() {
  const [done, setDone] = useState<string[]>([])
  const [prefs, setPrefs] = useState<NoticePrefs>(defaultPrefs)
  return (
    <>
      <div className="page-head"><Link to="/" className="back">← 홈</Link><h1>입력·알림</h1></div>
      <div className="input-grid">
        <div className="stack">
          <section className="card">
            <h2>사진으로 올리기</h2>
            <p className="sub">정산서나 영수증을 찍어 올리면 거래처·금액·입금일을 채워 드려요. 확인만 하고 확정하면 돼요.</p>
            <PhotoInput onDone={() => setDone((d) => [...new Set([...d, 'P1'])])} />
          </section>
          <section className="card">
            <h2>입력 확인</h2>
            <InputStatus done={done} />
          </section>
        </div>
        <div className="stack">
          <section className="card">
            <h2>머니메이트가 먼저 알려 드린 것</h2>
            <p className="sub">들어와서 확인하지 않아도 필요한 때 먼저 알려 드려요.</p>
            <Notices />
          </section>
          <section className="card prefs">
            <h2>알림 맞춤 설정</h2>
            <div className="pref"><label htmlFor="p-am">아침 자금 알림</label><input id="p-am" type="time" value={prefs.morningAt} onChange={(e) => setPrefs({ ...prefs, morningAt: e.target.value })} /><span className="muted">영업 전에 오늘 자금 상태를 보내요</span></div>
            <div className="pref"><label htmlFor="p-big">큰 지출 예고</label>
              <select id="p-big" value={prefs.bigSpend} onChange={(e) => setPrefs({ ...prefs, bigSpend: +e.target.value })}>
                {[1_000_000, 1_500_000, 3_000_000].map((v) => <option key={v} value={v}>{won(v)} 이상</option>)}
              </select><span className="muted">3일 전에 잔액이 충분한지 알려요</span></div>
            <div className="pref"><label htmlFor="p-rem">입력 요청</label>
              <select id="p-rem" value={prefs.remindAfter} onChange={(e) => setPrefs({ ...prefs, remindAfter: +e.target.value })}>
                {[3, 5, 7].map((v) => <option key={v} value={v}>{v}일째 입력이 없으면</option>)}
              </select><span className="muted">빠진 정산을 먼저 요청해요</span></div>
            <div className="pref"><label htmlFor="p-ins">정산 지연·차감 즉시 알림</label><input id="p-ins" type="checkbox" checked={prefs.instant} onChange={(e) => setPrefs({ ...prefs, instant: e.target.checked })} /><span className="muted">발견하는 즉시 보내요</span></div>
          </section>
        </div>
      </div>
    </>
  )
}
