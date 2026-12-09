import { Link } from 'react-router-dom'
import Notices from './Notices.tsx'
import { inputSources, needsInput } from '../../assistant.ts'

// 홈 상단: 먼저 알린 것 + 입력 요청
export default function AssistRow() {
  const missing = inputSources.filter(needsInput)
  return (
    <div className="split">
        <section className="card">
          <h2>오늘 먼저 알려 드린 것</h2>
          <Notices limit={3} />
        </section>
        <section className="card ask-input">
          <h2>입력 요청 <span className="pill red">{missing.length}건</span></h2>
          <p className="sub">자료가 빠지면 예측이 틀려져요. 빠진 정산을 사진으로 올려 주세요.</p>
          <ul className="miss-list">
            {missing.map((s) => <li key={s.id}><b>{s.name}</b><span className="muted"> · {s.missing ?? `${-s.lastDay}일째 입력 없음`}</span></li>)}
          </ul>
          <Link to="/input" className="btn">📷 사진으로 올리기</Link>
        </section>
      </div>
  )
}
