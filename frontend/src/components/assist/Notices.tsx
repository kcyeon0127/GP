import { Link } from 'react-router-dom'
import { kindLabel, notices, type Notice } from '../../assistant.ts'

const ICON: Record<Notice['kind'], string> = { morning: '☀', settlement: '!', bigspend: '₩', remind: '✎' }

// 머니메이트가 먼저 보낸 알림. 사장님이 들어와 확인하기 전에 먼저 알려 준다.
// mobile이면 입력 요청만 모바일 입력 탭으로 잇고, 나머지 상세 분석은 웹으로 보낸다.
export default function Notices({ limit, mobile = false }: { limit?: number; mobile?: boolean }) {
  const list = limit ? notices.slice(0, limit) : notices
  const target = (n: Notice) => (mobile ? (n.kind === 'remind' ? '/m/input' : undefined) : n.to)
  return (
    <ul className="notices">
      {list.map((n) => (
        <li key={n.id} className={`notice ${n.kind}`}>
          <span className="n-ico" aria-hidden>{ICON[n.kind]}</span>
          <div>
            <div className="n-meta"><b>{kindLabel(n.kind)}</b><span>{n.time}</span></div>
            <strong>{n.title}</strong>
            <p>{n.body}</p>
            {target(n) && <Link to={target(n)!} className="n-go">{n.kind === 'remind' ? '지금 올리기 →' : '자세히 보기 →'}</Link>}
          </div>
        </li>
      ))}
    </ul>
  )
}
