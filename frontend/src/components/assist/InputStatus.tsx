import { REMIND_AFTER, inputSources, lastInputLabel, needsInput } from '../../assistant.ts'

// 입력 누락 체크: 마지막 입력일과 빠진 정산 건을 보여 주고, 며칠째 없으면 먼저 요청한다.
export default function InputStatus({ done = [] as string[] }: { done?: string[] }) {
  const rows = inputSources.map((s) => ({ ...s, ok: done.includes(s.id) || !needsInput(s) }))
  const left = rows.filter((r) => !r.ok).length
  return (
    <div className="inputs">
      <p className="sub">
        {left ? <><b className="bad">{left}건</b>이 비어 있어요. {REMIND_AFTER}일 넘게 입력이 없으면 아침 알림으로 먼저 요청해요.</> : <>빠진 정산이 없어요. 예측이 최신 자료로 계산되고 있어요.</>}
      </p>
      <ul className="srcs">
        {rows.map((r) => (
          <li key={r.id} className={r.ok ? 'src-ok' : 'src-miss'}>
            <span className="dot" aria-hidden />
            <div>
              <b>{r.name}</b> <span className="muted">· {r.channel}</span>
              <div className="muted">마지막 입력 {done.includes(r.id) ? '방금' : lastInputLabel(r)}</div>
              {!r.ok && r.missing && <div className="miss-note">빠진 정산: {r.missing}</div>}
            </div>
            <span className={`pill ${r.ok ? 'green' : 'red'}`}>{r.ok ? '최신' : '입력 필요'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
