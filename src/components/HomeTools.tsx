import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAY = 86400000;
const toDate = (s: string) => (s ? new Date(s + 'T00:00:00') : null);
const fmt = (d: Date) => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };

type Slide = { id: string; bg: string; tag: string; tagC: string; btn: string; title: string; sub: string; cta: string };
const slides: Slide[] = [
  { id: 'benefit', bg: 'from-[#f6e8a6] to-[#f4e294]', tag: '임신·출산', tagC: 'text-[#1c1c1c] border-[#1c1c1c]', btn: 'bg-[#0f6b45]', title: '우리 집 혜택\n2분 계산기', sub: '7가지 질문으로 알아보는\n정부·지자체 지원금', cta: '내 혜택 계산하기' },
  { id: 'due', bg: 'from-[#c3d7e3] to-[#a9c4d6]', tag: '일정', tagC: 'text-[#1c1c1c] border-[#1c1c1c]', btn: 'bg-[#d2602f]', title: '출산 예정일\n계산기', sub: '마지막 생리일만 넣으면\n예정일과 임신 주수까지', cta: '확인하기' },
  { id: 'age', bg: 'from-[#f7f3ea] to-[#ebe4d4]', tag: '성장', tagC: 'text-[#1c1c1c] border-[#1c1c1c]', btn: 'bg-[#0f6b45]', title: '우리 아기\n월령 계산기', sub: '몇 개월 며칠인지,\n100일·첫돌 날짜까지', cta: '계산하기' },
  { id: 'gender', bg: 'from-[#f7d2bd] to-[#f2b394]', tag: '재미', tagC: 'text-[#1c1c1c] border-[#1c1c1c]', btn: 'bg-[#1c1c1c]', title: '재미로 보는\n아들·딸 예측', sub: '엄마 나이와 임신한 달로\n가볍게 보는 옛 속설', cta: '예측하기' },
  { id: 'naming', bg: 'from-[#cfe3d6] to-[#b9d7c4]', tag: '작명', tagC: 'text-[#1c1c1c] border-[#1c1c1c]', btn: 'bg-[#d2602f]', title: '아기 이름\n짓기', sub: '뜻·발음·한자까지\n꼭 보는 5가지', cta: '보러가기' },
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
  const to = (n: number) => { const el = ref.current; if (!el) return; const k = (n + slides.length) % slides.length; const c = el.children[k] as HTMLElement; el.scrollTo({ left: c.offsetLeft - 16, behavior: 'smooth' }); };
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const on = () => { const w = (el.firstElementChild as HTMLElement)?.offsetWidth + 12 || el.clientWidth; setI(Math.min(slides.length - 1, Math.round(el.scrollLeft / w))); };
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, []);
  return (
    <div>
      <div ref={ref} className="flex gap-3 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {slides.map(s => (
          <div key={s.id} className={`snap-center shrink-0 w-[88%] relative overflow-hidden rounded-3xl bg-gradient-to-br ${s.bg} border-[1.5px] border-[#1c1c1c] px-5 py-6 min-h-[250px]`}>
            <img src={`/images/ui/slide-${s.id}.jpg`} alt="" className="absolute right-0 top-1/2 -translate-y-1/2 w-[46%] mix-blend-multiply" loading="lazy" />
            <div className="relative w-[62%]">
              <span className={`inline-block bg-white/70 border rounded-full px-3 py-0.5 text-xs font-bold ${s.tagC}`}>{s.tag}</span>
              <h2 className="mt-3 text-[21px] leading-snug font-extrabold text-[#191f28] whitespace-pre-line">{s.title}</h2>
              <p className="mt-2 text-[13px] text-[#6b7684] whitespace-pre-line">{s.sub}</p>
              <button onClick={() => open(s.id, l)} className={`mt-4 ${s.btn} text-white rounded-xl px-4 py-2.5 text-sm font-bold shadow`}>{s.cta} →</button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-2 mt-3">
        {slides.map((s, k) => <button key={s.id} aria-label={`${k + 1}번`} onClick={() => to(k)} className={`w-2 h-2 rounded-full ${k === i ? 'bg-[#0f6b45]' : 'bg-[#d1d6db]'}`} />)}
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
      <section className="bg-white rounded-2xl border-[1.5px] border-[#1c1c1c] px-4 py-5">
        <h2 className="text-lg font-bold text-[#191f28] mb-4 px-1">도구 모음</h2>
        <div className="grid grid-cols-3 gap-y-5">
          {tools.map(([t, id]) => (
            <button key={id} onClick={() => open(id, l)} className="flex flex-col items-center">
              <img src={`/images/ui/icon-${id}.jpg`} alt="" className="w-[72px] h-[72px] rounded-full object-cover bg-[#f4f5f7]" loading="lazy" />
              <span className="mt-2 text-[13px] font-semibold text-[#333d4b]">{t}</span>
            </button>
          ))}
        </div>
      </section>
      <a href={l.mapUrl || l.namingUrl} className="flex items-center gap-3 rounded-2xl bg-[#a9c4d6] border-[1.5px] border-[#1c1c1c] p-5">
        <span className="flex-1">
          <span className="block text-[17px] font-extrabold text-[#191f28]">아기연구소 · 우리 가족 관계지도 만들기</span>
          <span className="block text-[13px] text-[#6b7684] mt-1">가족 관계를 한눈에 그리는 우리 집 지도</span>
          <span className="inline-block mt-3 border border-[#e8b9a0] rounded-full px-3 py-1 text-sm font-bold text-[#8a5a44] bg-white/70">참여하기 →</span>
        </span>
        <img src="/images/ui/map.jpg" alt="" className="w-[110px] mix-blend-multiply" loading="lazy" />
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
