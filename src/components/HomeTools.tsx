import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAY = 86400000;
const toDate = (s: string) => (s ? new Date(s + 'T00:00:00') : null);
const fmt = (d: Date) => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };

type Slide = { id: string; bg: string; dark?: boolean; img: string; tag: string; tab: string; title: string; sub: string; cta: string };
const slides: Slide[] = [
  { id: 'benefit', bg: 'linear-gradient(#00704A 62%,#D15B2E 62%)', dark: true, img: 'slide-blocks', tag: '임신부터 출산까지', tab: '혜택 계산기', title: '임신·출산\n혜택 계산기', sub: '7가지 질문, 약 2분이면\n우리 집 혜택이 나와요', cta: '내 혜택 계산하기' },
  { id: 'due', bg: '#A9C2D1', img: 'slide-due', tag: '일정', tab: '출산 예정일', title: '출산 예정일 계산기', sub: '마지막 생리일만 넣으면 예정일과 임신 주수까지', cta: '확인하기' },
  { id: 'age', bg: '#F6E596', img: 'slide-age', tag: '성장', tab: '아기 월령', title: '우리 아기 월령 계산기', sub: '몇 개월 며칠인지, 100일·첫돌 날짜까지', cta: '계산하기' },
  { id: 'gender', bg: '#f2b394', img: 'slide-gender', tag: '재미', tab: '아들·딸 예측', title: '재미로 보는 아들·딸 예측', sub: '엄마 나이와 임신한 달로 가볍게 보는 옛 속설', cta: '예측하기' },
  { id: 'naming', bg: '#cfe3d6', img: 'slide-naming', tag: '작명', tab: '이름 짓기', title: '아기 이름 짓기', sub: '뜻·발음·한자까지 꼭 보는 5가지', cta: '보러가기' },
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
  const to = (n: number) => { const el = ref.current; if (!el) return; const k = (n + slides.length) % slides.length; const c = el.children[k] as HTMLElement; el.scrollTo({ left: c.offsetLeft, behavior: 'smooth' }); };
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
    <div className="border border-[#1E1E1E] rounded-xl overflow-hidden bg-[#F3EFE7]" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onTouchStart={() => setHold(true)} onTouchEnd={() => setTimeout(() => setHold(false), 3000)}>
      <div className="relative">
        <div ref={ref} className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {slides.map(s => (
            <div key={s.id} style={{ background: s.bg }} className="snap-start shrink-0 w-[88%] md:w-[86%] relative overflow-hidden border-r border-[#1E1E1E] min-h-[220px] md:min-h-[300px] px-5 md:px-12 py-7 md:py-12">
              <img src={`/images/ui/${s.img}.jpg`} alt="" className={`absolute right-0 bottom-0 w-[40%] md:w-[38%] ${s.dark ? '' : 'mix-blend-multiply'}`} />
              <div className="relative w-[62%] md:w-[58%]">
                <span className="inline-block bg-white border border-[#1E1E1E] rounded-full px-3 py-0.5 text-xs font-bold text-[#1E1E1E]">{s.tag}</span>
                <h2 className={`mt-3 text-[22px] md:text-[30px] leading-tight font-black whitespace-pre-line ${s.dark ? 'text-white' : 'text-[#1E1E1E]'}`}>{s.title}</h2>
                <p className={`mt-2 text-[13px] md:text-[15px] whitespace-pre-line ${s.dark ? 'text-white/90' : 'text-[#333]'}`}>{s.sub}</p>
                <button onClick={() => open(s.id, l)} className="mt-5 bg-[#F6E596] border border-[#1E1E1E] text-[#1E1E1E] rounded-md px-4 py-2 text-sm md:text-base font-extrabold">{s.cta} →</button>
              </div>
            </div>
          ))}
        </div>
        <button aria-label="이전" onClick={() => to(i - 1)} className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 items-center justify-center bg-white border border-[#1E1E1E] rounded"><ChevronLeft size={18} /></button>
        <button aria-label="다음" onClick={() => to(i + 1)} className="hidden md:flex absolute right-[15%] top-1/2 -translate-y-1/2 w-8 h-8 items-center justify-center bg-white border border-[#1E1E1E] rounded"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-5 border-t border-[#1E1E1E] text-[11px] md:text-sm">
        {slides.map((s, k) => <button key={s.id} onClick={() => to(k)} className={`py-2.5 ${k ? 'border-l border-[#1E1E1E]' : ''} ${k === i ? 'bg-[#F6E596] font-extrabold' : 'bg-white'}`}><span className="hidden md:inline">0{k + 1} </span>{s.tab}</button>)}
      </div>
    </div>
  );
}

const Box = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <section id={id} className="bg-white rounded-3xl shadow-sm p-5 scroll-mt-4">
    <h3 className="text-lg font-bold mb-3">{title}</h3>
    {children}
  </section>
);
const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between py-2 border-b last:border-0 border-[#f0f0f0]"><span className="text-[#666]">{k}</span><b>{v}</b></div>
);
const input = 'w-full rounded-xl bg-[#f4f5f7] px-4 py-3 text-base';

export function DueDate() {
  const [lmp, setLmp] = useState('');
  const [cycle, setCycle] = useState(28);
  const d = toDate(lmp);
  let out = null;
  if (d) {
    const due = new Date(d.getTime() + (280 + cycle - 28) * DAY);
    const days = Math.floor((today().getTime() - d.getTime()) / DAY);
    const left = Math.ceil((due.getTime() - today().getTime()) / DAY);
    out = days < 0 || days > 300 ? <p className="text-sm text-[#e53935] mt-3">날짜를 다시 확인해 주세요.</p> : (
      <div className="mt-4 bg-[#fff4ef] rounded-2xl p-4">
        <Row k="출산 예정일" v={fmt(due)} />
        <Row k="지금" v={`임신 ${Math.floor(days / 7)}주 ${days % 7}일`} />
        <Row k="예정일까지" v={left >= 0 ? `D-${left}` : `${-left}일 지남`} />
      </div>
    );
  }
  return (
    <Box id="tool-due" title="🤰 출산 예정일 계산기">
      <label className="text-sm text-[#666]">마지막 생리 시작일</label>
      <input type="date" value={lmp} onChange={e => setLmp(e.target.value)} className={input + ' mt-1 mb-3'} />
      <label className="text-sm text-[#666]">생리 주기 ({cycle}일)</label>
      <input type="range" min={21} max={35} value={cycle} onChange={e => setCycle(+e.target.value)} className="w-full accent-[#f4511e]" />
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
      <div className="mt-4 bg-[#eef7fd] rounded-2xl p-4">
        <Row k="오늘" v={`${m}개월 ${rest}일 (${days + 1}일째)`} />
        <Row k="100일" v={fmt(d100)} />
        <Row k="첫돌" v={fmt(first)} />
        {m <= 12 && <button onClick={() => { location.href = '/#month-guide'; }} className="mt-3 w-full rounded-xl bg-[#0288d1] text-white py-3 font-bold">{m}개월 발달 보러 가기</button>}
      </div>
    );
  }
  return (
    <Box id="tool-age" title="👶 아기 월령 계산기">
      <label className="text-sm text-[#666]">아기 생일</label>
      <input type="date" value={b} onChange={e => setB(e.target.value)} className={input + ' mt-1'} />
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
        <h2 className="text-lg font-extrabold mb-3">도구 모음</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 border border-[#1E1E1E] rounded-xl overflow-hidden">
          {tools.map(([t, id], k) => (
            <button key={id} onClick={() => open(id, l)} style={{ background: ['#A9C2D1', '#F6E596', '#F3EFE7', '#A9C2D1', '#F6E596', '#D15B2E'][k] }} className={`flex flex-col items-center justify-center gap-1.5 py-3 md:py-5 border-[#1E1E1E] ${k % 3 ? 'border-l' : ''} ${k > 2 ? 'border-t md:border-t-0' : ''} md:border-l md:first:border-l-0`}>
              <img src={`/images/ui/icon-${id}.jpg`} alt="" className="w-11 h-11 md:w-14 md:h-14 object-cover mix-blend-multiply rounded" />
              <span className={`text-[13px] font-bold ${id === 'naming' ? 'text-[#F6E596]' : 'text-[#1E1E1E]'}`}>{t}</span>
            </button>
          ))}
        </div>
      </section>
      <a href={l.mapUrl || l.namingUrl} className="flex items-center gap-3 rounded-xl bg-[#A9C2D1] border border-[#1E1E1E] p-5 md:px-10 md:py-8">
        <span className="flex-1">
          <span className="inline-block bg-white border border-[#1E1E1E] rounded-full px-3 py-0.5 text-xs font-bold">아기연구소 연동</span>
          <span className="block mt-2 text-[20px] md:text-[28px] font-black text-[#1E1E1E]">우리 아기, 누구 닮았을까?</span>
          <span className="inline-block mt-3 bg-[#D15B2E] text-white border border-[#1E1E1E] rounded-md px-4 py-2 text-sm font-bold">관계지도 만들기 →</span>
        </span>
        <img src="/images/ui/map.jpg" alt="" className="w-[110px] md:w-[220px]" loading="lazy" />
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
    <Box id="tool-gender" title="🎀 재미로 보는 아들·딸">
      <label className="text-sm text-[#666]">엄마 나이 (한국 나이, {age}세)</label>
      <input type="range" min={18} max={45} value={age} onChange={e => { setAge(+e.target.value); setShow(false); }} className="w-full accent-[#f06292] mb-3" />
      <label className="text-sm text-[#666]">임신한 달</label>
      <select value={mon} onChange={e => { setMon(+e.target.value); setShow(false); }} className={input + ' mt-1'}>
        {Array.from({ length: 12 }, (_, k) => <option key={k} value={k + 1}>{k + 1}월</option>)}
      </select>
      <button onClick={() => setShow(true)} className="mt-4 w-full rounded-xl bg-[#f06292] text-white py-3 font-bold">결과 보기</button>
      {show && (
        <div className={`mt-4 rounded-2xl p-5 text-center ${boy ? 'bg-[#e8eaf6]' : 'bg-[#fce4ec]'}`}>
          <p className="text-4xl">{boy ? '👦' : '👧'}</p>
          <p className="text-xl font-extrabold mt-2">속설로는 {boy ? '아들' : '딸'}이에요!</p>
          <p className="text-sm text-[#666] mt-1">엄마 나이 {age} + 임신한 달 {mon} = {age + mon} ({boy ? '홀수' : '짝수'})</p>
        </div>
      )}
      <p className="text-xs text-[#999] mt-3">옛날부터 전해 오는 속설(합이 홀수면 아들, 짝수면 딸)로 본 재미용 결과예요. 의학적 근거는 없어요. 정확한 성별은 병원 검사로 확인하세요.</p>
    </Box>
  );
}
