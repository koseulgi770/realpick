import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Calculator, CalendarHeart, Blocks, Ruler, ALargeSmall } from 'lucide-react';

const DAY = 86400000;
const toDate = (s: string) => (s ? new Date(s + 'T00:00:00') : null);
const fmt = (d: Date) => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };

type Slide = { id: string; bg: string; art?: string; dark?: boolean; img: string; tag: string; tab: string; title: string; sub: string; cta: string };
const slides: Slide[] = [
  { id: 'benefit', bg: '#00704A', art: 'linear-gradient(#00704A 62%,#D15B2E 62%)', cover: true, dark: true, img: 'hero-home', tag: '임신부터 출산까지', tab: '혜택 계산기', title: '임신·출산\n혜택 계산기', sub: '7가지 질문, 약 2분이면\n우리 집 혜택이 나와요', cta: '내 혜택 계산하기' },
  { id: 'gender', bg: '#00704A', cover: true, dark: true, img: 'slide-gender', tag: '재미', tab: '아들·딸 예측', title: '재미로 보는\n아들·딸 예측', sub: '엄마 나이와 임신한 달로 가볍게 보는 옛 속설', cta: '예측하기' },
  { id: 'naming', bg: '#00704A', cover: true, dark: true, img: 'slide-naming', tag: '작명', tab: '이름 짓기', title: '아기 이름 짓기', sub: '뜻·발음·한자까지 꼭 보는 5가지', cta: '보러가기' },
  { id: 'age', bg: '#D15B2E', cover: true, dark: true, img: 'slide-age', tag: '성장', tab: '아기 월령', title: '우리 아기\n월령 계산기', sub: '몇 개월 며칠인지, 100일·첫돌 날짜까지', cta: '계산하기' },
];

type Links = { onStart: () => void; namingUrl: string; mapUrl?: string };
const open = (id: string, l: Links) => {
  if (id === 'benefit') return l.onStart();
  const h = id === 'due' ? '/tools/due-date/' : id === 'age' ? '/tools/baby-age/' : id === 'gender' ? '/tools/gender/' : id === 'naming' ? l.namingUrl : '#month-guide';
  if (h.startsWith('#')) document.querySelector(h)?.scrollIntoView({ behavior: 'smooth' }); else location.href = h;
};

function Carousel({ l }: { l: Links }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const to = (n: number) => { const el = ref.current; if (!el) return; const k = (n + slides.length) % slides.length; const c = el.children[k] as HTMLElement; el.scrollTo({ left: c.offsetLeft, behavior: n < 0 || n >= slides.length ? 'auto' : 'smooth' }); };
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const on = () => { const w = (el.firstElementChild as HTMLElement)?.offsetWidth || el.clientWidth; setI(Math.min(slides.length - 1, Math.round(el.scrollLeft / w))); };
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, []);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => to(i + 1), 3000);
    return () => clearTimeout(t);
  }, [i, hold]);
  return (
    <div className="border border-[#1E1E1E] rounded-lg overflow-hidden bg-[#FAF8F3]" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onTouchStart={() => setHold(true)} onTouchEnd={() => setTimeout(() => setHold(false), 3000)}>
      <div ref={ref} className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {slides.map(s => (
          <div key={s.id} className="snap-start shrink-0 w-full flex min-h-[230px] md:min-h-[320px]">
            <div style={{ background: s.bg }} className="flex-1 min-w-0 flex flex-col justify-center px-5 md:px-14 py-7">
              <span className="self-start bg-[#FAF8F3] border border-[#1E1E1E] rounded-full px-3 py-0.5 text-xs font-bold text-[#1E1E1E]">{s.tag}</span>
              <h2 className={`mt-3 text-[22px] md:text-[34px] leading-tight font-bold whitespace-pre-line [word-break:keep-all] ${s.dark ? 'text-white' : 'text-[#1E1E1E]'}`}>{s.title}</h2>
              <p className={`mt-2 text-[13px] md:text-[16px] whitespace-pre-line [word-break:keep-all] ${s.dark ? 'text-white' : 'text-[#1E1E1E]'}`}>{s.sub}</p>
              <button onClick={() => open(s.id, l)} className="self-start mt-5 bg-[#F6E596] border border-[#1E1E1E] text-[#1E1E1E] rounded-md px-4 py-2 text-sm md:text-base font-bold">{s.cta} →</button>
            </div>
            <div style={{ background: s.art || s.bg }} className="relative w-[40%] md:w-[42%] shrink-0 flex items-end justify-center overflow-hidden">
              <img src={`/images/ui/${s.img}.jpg`} alt="" className={s.cover ? "absolute inset-0 w-full h-full object-cover" : `w-full max-h-full object-contain ${s.dark ? "" : "mix-blend-multiply"}`} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex border-t border-[#1E1E1E] text-[11px] md:text-sm">
        <button aria-label="이전" onClick={() => to(i - 1)} className="px-2 md:px-4 bg-[#FAF8F3] border-r border-[#1E1E1E]"><ChevronLeft size={16} /></button>
        <div className="flex-1 grid grid-cols-4">
          {slides.map((s, k) => <button key={s.id} onClick={() => to(k)} className={`py-2 px-0.5 leading-tight [word-break:keep-all] ${k ? 'border-l border-[#1E1E1E]' : ''} ${k === i ? 'bg-[#F6E596] font-bold' : 'bg-[#FAF8F3]'}`}><span className="hidden md:inline">0{k + 1} </span>{s.tab}</button>)}
        </div>
        <button aria-label="다음" onClick={() => to(i + 1)} className="px-2 md:px-4 bg-[#FAF8F3] border-l border-[#1E1E1E]"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}

const GenderIcon = (p: { size?: number; strokeWidth?: number }) => (
  <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={p.strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="14" r="4.5" /><path d="M11.2 10.8 17 5M13 5h4v4" /><path d="M8 18.5V22M6 20.5h4" />
  </svg>
);
const ICONS: Record<string, (p: { size?: number; strokeWidth?: number }) => JSX.Element> = { benefit: Calculator, due: CalendarHeart, age: Blocks, gender: GenderIcon, month: Ruler, naming: ALargeSmall };

const FamilyMap = () => (
  <svg viewBox="0 0 220 120" className="w-[120px] md:w-[220px] shrink-0" fill="none" stroke="#1E1E1E" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <circle cx="70" cy="18" r="9" /><path d="M56 42c2-9 8-13 14-13s12 4 14 13" />
    <circle cx="150" cy="18" r="9" /><path d="M136 42c2-9 8-13 14-13s12 4 14 13" />
    <path d="M86 28h48" strokeDasharray="4 4" /><path d="M110 28v26M40 54h140M40 54v12M110 54v12M180 54v12" />
    <circle cx="40" cy="76" r="7" /><path d="M29 98c2-7 6-10 11-10s9 3 11 10" />
    <path d="M110 92c-6-5-10-8-10-12a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-4 7-10 12z" />
    <circle cx="180" cy="76" r="7" /><path d="M169 98c2-7 6-10 11-10s9 3 11 10" />
  </svg>
);

const Box = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <section id={id} className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg p-5 scroll-mt-4">
    <h3 className="text-lg font-bold mb-3">{title}</h3>
    {children}
  </section>
);
const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between py-2 border-b last:border-0 border-[#1E1E1E]"><span className="text-[#666]">{k}</span><b>{v}</b></div>
);
const input = 'w-full rounded-md border border-[#1E1E1E] bg-white px-4 py-3 text-base';

export function DueDate() {
  const [lmp, setLmp] = useState('');
  const [cycle, setCycle] = useState(28);
  const d = toDate(lmp);
  let out = null;
  if (d) {
    const due = new Date(d.getTime() + (280 + cycle - 28) * DAY);
    const days = Math.floor((today().getTime() - d.getTime()) / DAY);
    const left = Math.ceil((due.getTime() - today().getTime()) / DAY);
    if (days >= 28 && days <= 300) try { localStorage.setItem('rp_preg_week', String(Math.floor(days / 7))); localStorage.setItem('rp_preg_week_at', String(Date.now())); } catch { /* 저장 안 돼도 계산은 그대로 */ }
    out = days < 0 || days > 300 ? <p className="text-sm text-[#e53935] mt-3">날짜를 다시 확인해 주세요.</p> : (
      <div className="mt-4 bg-[#F6E596] border border-[#1E1E1E] rounded-md p-4">
        <Row k="출산 예정일" v={fmt(due)} />
        <Row k="지금" v={`임신 ${Math.floor(days / 7)}주 ${days % 7}일`} />
        <Row k="예정일까지" v={left >= 0 ? `D-${left}` : `${-left}일 지남`} />
      </div>
    );
  }
  return (
    <Box id="tool-due" title="출산 예정일 계산기">
      <label className="text-sm text-[#666]">마지막 생리 시작일</label>
      <input type="date" lang="ko" value={lmp} onChange={e => setLmp(e.target.value)} className={input + ' mt-1'} />
      <p className="text-xs text-[#666] mt-1 mb-3">예: 2026-05-01 (달력에서 골라도 돼요)</p>
      <label className="text-sm text-[#666]">생리 주기 ({cycle}일)</label>
      <input type="range" min={21} max={35} value={cycle} onChange={e => setCycle(+e.target.value)} className="w-full accent-[#00704A]" />
      {out}
      <p className="text-xs text-[#999] mt-3">네겔레 법칙(마지막 생리일 + 280일)으로 계산한 참고값이에요. 정확한 날짜는 초음파 검사로 확인하세요.</p>
    </Box>
  );
}

export function BabyAge() {
  const [b, setB] = useState('');
  const d = toDate(b);
  let out = null;
  if (d) {
    const t = today();
    const days = Math.floor((t.getTime() - d.getTime()) / DAY);
    let m = (t.getFullYear() - d.getFullYear()) * 12 + t.getMonth() - d.getMonth();
    if (t.getDate() < d.getDate()) m--;
    const anchor = new Date(d); anchor.setMonth(d.getMonth() + m);
    const rest = Math.floor((t.getTime() - anchor.getTime()) / DAY);
    const d100 = new Date(d.getTime() + 99 * DAY);
    const first = new Date(d); first.setFullYear(d.getFullYear() + 1);
    out = days < 0 ? <p className="text-sm text-[#e53935] mt-3">생일을 다시 확인해 주세요.</p> : (
      <div className="mt-4 bg-[#A9C2D1] border border-[#1E1E1E] rounded-md p-4">
        <Row k="오늘" v={`${m}개월 ${rest}일 (${days + 1}일째)`} />
        <Row k="100일" v={fmt(d100)} />
        <Row k="첫돌" v={fmt(first)} />
        {m <= 12 && <button onClick={() => { location.href = '/#month-guide'; }} className="mt-3 w-full rounded-md border border-[#1E1E1E] bg-[#00704A] text-white py-3 font-bold">{m}개월 발달 보러 가기</button>}
      </div>
    );
  }
  return (
    <Box id="tool-age" title="아기 월령 계산기">
      <label className="text-sm text-[#666]">아기 생일</label>
      <input type="date" lang="ko" value={b} onChange={e => setB(e.target.value)} className={input + ' mt-1'} />
      <p className="text-xs text-[#666] mt-1">예: 2026-05-01 (달력에서 골라도 돼요)</p>
      {out}
      <p className="text-xs text-[#999] mt-3">100일은 태어난 날을 1일로 세는 우리나라 방식이에요.</p>
    </Box>
  );
}

export default function HomeTools(l: Links) {
  const tools: [string, string][] = [
    ['혜택 계산기', 'benefit'], ['출산 예정일', 'due'], ['아기 월령', 'age'],
    ['아들·딸 예측', 'gender'], ['월령별 발달', 'month'], ['이름 짓기', 'naming'],
  ];
  return (
    <div className="space-y-4">
      <Carousel l={l} />
      <section>
        <h2 className="text-lg font-bold mb-3 [word-break:keep-all]">도구 모음</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 border border-[#1E1E1E] rounded-lg overflow-hidden">
          {tools.map(([t, id], k) => {
            const I = ICONS[id];
            return (
              <button key={id} onClick={() => open(id, l)} className={`flex flex-col items-center justify-center gap-2 py-4 md:py-6 border-[#1E1E1E] ${id === 'benefit' ? 'bg-[#A9C2D1]' : 'bg-[#FAF8F3]'} ${k % 3 ? 'border-l' : ''} ${k > 2 ? 'border-t md:border-t-0' : ''} ${k ? 'md:border-l' : ''}`}>
                <span className="text-[#1E1E1E]"><I size={36} strokeWidth={1} /></span>
                <span className="text-[13px] font-bold text-[#1E1E1E] [word-break:keep-all]">{t}</span>
              </button>
            );
          })}
        </div>
      </section>
      <a href={l.mapUrl || l.namingUrl} className="flex items-center gap-3 rounded-lg bg-[#FAF8F3] border border-[#1E1E1E] p-5 md:px-10 md:py-8">
        <span className="flex-1 min-w-0">
          <span className="inline-block bg-[#F6E596] border border-[#1E1E1E] rounded-full px-3 py-0.5 text-xs font-bold">아기연구소 연동</span>
          <span className="block mt-2 text-[20px] md:text-[28px] font-bold text-[#1E1E1E] [word-break:keep-all]">우리 아기, 누구 닮았을까?</span>
          <span className="inline-block mt-3 bg-[#D15B2E] text-white border border-[#1E1E1E] rounded-md px-4 py-2 text-sm font-bold">관계지도 만들기 →</span>
        </span>
        <FamilyMap />
      </a>
    </div>
  );
}

export function GenderFun() {
  const [age, setAge] = useState(30);
  const [mon, setMon] = useState(1);
  const [show, setShow] = useState(false);
  const boy = (age + mon) % 2 === 1;
  return (
    <Box id="tool-gender" title="재미로 보는 아들·딸">
      <label className="text-sm text-[#666]">엄마 나이 (한국 나이, {age}세)</label>
      <input type="range" min={18} max={45} value={age} onChange={e => { setAge(+e.target.value); setShow(false); }} className="w-full accent-[#00704A] mb-3" />
      <label className="text-sm text-[#666]">임신한 달</label>
      <select value={mon} onChange={e => { setMon(+e.target.value); setShow(false); }} className={input + ' mt-1'}>
        {Array.from({ length: 12 }, (_, k) => <option key={k} value={k + 1}>{k + 1}월</option>)}
      </select>
      <button onClick={() => setShow(true)} className="mt-4 w-full rounded-md border border-[#1E1E1E] bg-[#D15B2E] text-white py-3 font-bold">결과 보기</button>
      {show && (
        <div className={`mt-4 rounded-md border border-[#1E1E1E] p-5 text-center ${boy ? 'bg-[#A9C2D1]' : 'bg-[#F6E596]'}`}>
          <p className="text-4xl">{boy ? '👦' : '👧'}</p>
          <p className="text-xl font-extrabold mt-2">속설로는 {boy ? '아들' : '딸'}이에요!</p>
          <p className="text-sm text-[#666] mt-1">엄마 나이 {age} + 임신한 달 {mon} = {age + mon} ({boy ? '홀수' : '짝수'})</p>
        </div>
      )}
      <p className="text-xs text-[#999] mt-3">옛날부터 전해 오는 속설(합이 홀수면 아들, 짝수면 딸)로 본 재미용 결과예요. 의학적 근거는 없어요. 정확한 성별은 병원 검사로 확인하세요.</p>
    </Box>
  );
}
