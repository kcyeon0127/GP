// 멘토 자문(11/26) 반영: 입력 누락 체크, 선제 알림, 사진 입력.
// 지금은 합성 데이터 시연이다. 사진 인식 결과·알림 발송은 고정 예시이고, 실제 연동 시 이 파일만 교체한다.
import { isRisk } from './demo.ts'
import { base, signalOf } from './engine.ts'
import { alertWindowEvents, business, dayLabel, won } from './data.ts'

// ---------- 입력 누락 체크 ----------
export interface InputSource {
  id: string
  name: string // 정산 자료 이름
  channel: string // 들어오는 경로
  lastDay: number // 마지막 입력일(오늘 기준 -N일)
  cycleDays: number // 보통 이 주기로 새 자료가 생긴다
  missing?: string // 빠진 정산 건
}

export const REMIND_AFTER = 5 // 며칠째 입력이 없으면 먼저 요청한다

export const inputSources: InputSource[] = [
  { id: 'P1', name: '한빛식자재 정산서', channel: '종이 정산서', lastDay: -9, cycleDays: 30, missing: '9월분 정산서 (9/25 발행분)' },
  { id: 'P2', name: '청춘마켓 정산 내역', channel: '파일 내려받기', lastDay: -6, cycleDays: 7, missing: '9/22~9/28 주간 정산' },
  { id: 'P3', name: '온누리푸드 정산 내역', channel: '파일 내려받기', lastDay: -1, cycleDays: 7 },
  { id: 'BANK', name: '사업자 통장 거래내역', channel: '파일 올리기', lastDay: 0, cycleDays: 1 },
]

export const daysSince = (s: InputSource) => -s.lastDay
export const needsInput = (s: InputSource) => !!s.missing || daysSince(s) >= REMIND_AFTER
export const lastInputLabel = (s: InputSource) => (s.lastDay === 0 ? '오늘' : `${dayLabel(s.lastDay)} (${daysSince(s)}일 전)`)

// ---------- 선제 알림 ----------
export type NoticeKind = 'morning' | 'settlement' | 'bigspend' | 'remind'
export interface Notice {
  id: string
  kind: NoticeKind
  time: string
  title: string
  body: string
  to?: string // 웹에서 자세히 볼 곳
}

const KIND_LABEL: Record<NoticeKind, string> = { morning: '아침 자금 알림', settlement: '정산 이상', bigspend: '큰 지출 예고', remind: '입력 요청' }
export const kindLabel = (k: NoticeKind) => KIND_LABEL[k]

const f = base.forecast
const sig = signalOf(f)
export const BIG_SPEND = 1_500_000 // 이 금액 이상 지출은 3일 전에 미리 알린다
export const bigSpends = alertWindowEvents.filter((e) => e.direction === 'out' && e.amount >= BIG_SPEND).sort((a, b) => a.day - b.day)
const nextBig = bigSpends[0]

const morningBody =
  sig.level === 'red' && f.firstShortDay
    ? `오늘 잔액 ${won(business.startBalance)}. ${dayLabel(f.firstShortDay)}에 잔액이 부족해질 것으로 보여요(최대 부족액 ${won(-f.minP50)}). 대응안 2가지를 준비해 뒀어요.`
    : `오늘 잔액 ${won(business.startBalance)}. 4주 안에 부족 예상은 없어요. 가장 낮을 때는 ${dayLabel(f.minDay)} 전후 ${won(f.minP50)}이에요.`

const missingCount = inputSources.filter(needsInput).length

export const notices: Notice[] = [
  { id: 'n-morning', kind: 'morning', time: '오늘 07:30', title: sig.level === 'red' ? '자금 부족이 예상돼요' : '오늘 자금 상태: 안정', body: morningBody, to: '/' },
  ...(isRisk
    ? [{ id: 'n-delay', kind: 'settlement' as const, time: '어제 18:12', title: '한빛식자재 정산이 14일 늦어져요', body: `원래 ${dayLabel(6)} 들어올 ${won(3_200_000)}이 ${dayLabel(20)}로 밀렸어요. 이 때문에 최초 부족일이 앞당겨졌어요.`, to: '/map' }]
    : [{ id: 'n-fee', kind: 'settlement' as const, time: '어제 18:12', title: '청춘마켓 정산에서 수수료가 더 빠졌어요', body: `지난달보다 차감률이 1.2%p 높아요(약 ${won(25_000)}). 정산 내역을 확인해 보세요.`, to: '/ledger' }]),
  ...(nextBig
    ? [{ id: 'n-big', kind: 'bigspend' as const, time: `${dayLabel(Math.max(0, nextBig.day - 3))} 예정`, title: `${dayLabel(nextBig.day)} ${nextBig.label} ${won(nextBig.amount)}`, body: `큰 지출 3일 전에 잔액이 충분한지 다시 알려 드릴게요.` }]
    : []),
  { id: 'n-remind', kind: 'remind', time: '오늘 07:30', title: `입력이 빠진 정산 ${missingCount}건`, body: '한빛식자재 9월 정산서가 아직 없어요. 사진만 찍어 올려 주시면 나머지는 정리할게요.', to: '/input' },
]

// 알림 맞춤 설정(시연: 화면 안에서만 바뀐다)
export interface NoticePrefs { morningAt: string; bigSpend: number; remindAfter: number; instant: boolean }
export const defaultPrefs: NoticePrefs = { morningAt: '07:30', bigSpend: BIG_SPEND, remindAfter: REMIND_AFTER, instant: true }

// ---------- 사진 입력 (시연: 예시 정산서의 인식 결과) ----------
export const SAMPLE_PHOTO = `${import.meta.env.BASE_URL}demo/settlement-photo.jpg`
export interface Recognized { label: string; value: string; key: string }
export const sampleRecognized: Recognized[] = [
  { key: 'partner', label: '거래처', value: '한빛식자재' },
  { key: 'period', label: '정산 기간', value: '2026.09.01 ~ 2026.09.30' },
  { key: 'sales', label: '납품 금액', value: '3,420,000원' },
  { key: 'fee', label: '차감(반품·수수료)', value: '220,000원' },
  { key: 'amount', label: '입금 예정액', value: '3,200,000원' },
  { key: 'payday', label: '입금 예정일', value: '2026.10.07' },
]

// 확정 후 안내 문구. 위험 데모에서는 거래처가 이미 지연을 알려 와 지연 반영 날짜로 계산한다.
export const afterConfirm: string = isRisk
  ? `한빛식자재 9월분 ${won(3_200_000)}을 반영했어요. 정산서상 입금일은 ${dayLabel(6)}이지만 거래처가 14일 지연을 알려 와 ${dayLabel(20)}로 계산해요.`
  : `한빛식자재 9월분 ${won(3_200_000)}을 ${dayLabel(6)} 입금 예정으로 반영했어요. 빠진 정산이 1건 줄었어요.`
