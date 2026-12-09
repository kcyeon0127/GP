import { useEffect, useRef, useState } from 'react'
import { SAMPLE_PHOTO, afterConfirm, sampleRecognized } from '../../assistant.ts'

type Step = 'pick' | 'reading' | 'check' | 'done'

// 사진 입력: 정산서·영수증을 찍어 올리면 항목을 채워 보여 주고, 사장님이 확인해 확정한다.
// 시연 버전이라 어떤 사진을 올려도 예시 정산서의 인식 결과를 보여 준다.
export default function PhotoInput({ onDone, compact = false }: { onDone?: () => void; compact?: boolean }) {
  const [step, setStep] = useState<Step>('pick')
  const [src, setSrc] = useState<string | null>(null)
  const [vals, setVals] = useState(() => Object.fromEntries(sampleRecognized.map((r) => [r.key, r.value])))
  const [shown, setShown] = useState(0)
  const file = useRef<HTMLInputElement>(null)

  const start = (url: string) => { setSrc(url); setStep('reading'); setShown(0) }
  useEffect(() => {
    if (step !== 'reading') return
    const t = setTimeout(() => setStep('check'), 1600)
    return () => clearTimeout(t)
  }, [step])
  useEffect(() => {
    if (step !== 'check' || shown >= sampleRecognized.length) return
    const t = setTimeout(() => setShown((n) => n + 1), 180)
    return () => clearTimeout(t)
  }, [step, shown])

  if (step === 'pick') {
    return (
      <div className={`photo pick ${compact ? 'compact' : ''}`}>
        <button type="button" className="shoot" onClick={() => file.current?.click()}>
          <span className="cam" aria-hidden>📷</span>
          <b>정산서·영수증 사진 찍기</b>
          <span className="muted">파일을 내려받지 않아도 돼요</span>
        </button>
        <input ref={file} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) start(URL.createObjectURL(f)) }} />
        <button type="button" className="link-btn sample" onClick={() => start(SAMPLE_PHOTO)}>예시 정산서로 해 보기</button>
      </div>
    )
  }
  return (
    <div className={`photo ${compact ? 'compact' : ''}`}>
      <div className={`shot ${step === 'reading' ? 'scanning' : ''}`}>
        {src && <img src={src} alt="올린 정산서 사진" />}
        {step === 'reading' && <div className="scan-line" aria-hidden />}
      </div>
      <div className="read">
        {step === 'reading' && <p className="reading" role="status">정산서에서 항목을 찾고 있어요…</p>}
        {(step === 'check' || step === 'done') && (
          <>
            <h3>찾은 항목 <span className="pill soon">시연용 예시 결과</span></h3>
            <p className="muted small">틀린 곳이 있으면 고쳐 주세요. 확정해야 예측에 반영돼요.</p>
            <div className="fields">
              {sampleRecognized.slice(0, shown).map((r) => (
                <label key={r.key} className="fld">
                  <span>{r.label}</span>
                  <input type="text" value={vals[r.key]} disabled={step === 'done'} onChange={(e) => setVals((v) => ({ ...v, [r.key]: e.target.value }))} />
                </label>
              ))}
            </div>
            {step === 'check' && shown >= sampleRecognized.length && (
              <div className="photo-actions">
                <button type="button" className="btn" onClick={() => { setStep('done'); onDone?.() }}>확정하고 예측에 반영</button>
                <button type="button" className="btn ghost" onClick={() => setStep('pick')}>다시 찍기</button>
              </div>
            )}
            {step === 'done' && <p className="done-note" role="status">✓ {afterConfirm}</p>}
          </>
        )}
      </div>
    </div>
  )
}
