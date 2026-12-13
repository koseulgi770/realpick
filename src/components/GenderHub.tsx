import { useState, useRef } from 'react';

const box = 'bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg';
const res = 'mt-4 p-4 bg-[#A9C2D1] border border-[#1E1E1E] rounded-lg text-center';
const opt = (on: boolean) => `p-2.5 border border-[#1E1E1E] rounded-md text-[13px] font-semibold ${on ? 'bg-[#F6E596] font-extrabold' : 'bg-white'}`;
const TABS = ['01 중국식 달력', '02 속설 5문답', '03 태몽 해몽', '04 각도법 측정기'];

const QUIZ: [string, string, string][] = [
  ['요즘 더 당기는 음식은?', '고기·짠맛·매운맛', '과일·신맛·단 음식'],
  ['배 모양이나 느낌은?', '앞으로 뾰족하게 나온 편', '옆으로 둥글게 퍼진 편'],
  ['최근 피부 상태는?', '오히려 맑아진 편', '트러블이 늘어난 편'],
  ['태아 심박수(기억난다면)?', '140bpm 미만 쪽', '140bpm 이상 쪽'],
  ['입덧 정도는?', '비교적 무난한 편', '초기부터 꽤 심한 편'],
];

const DREAMS: [string, string][] = [
  ['호랑이·사자', '옛날부터 아들 태몽으로 많이 꼽혀요. 요즘은 씩씩한 딸 태몽으로도 자주 이야기해요.'],
  ['복숭아·딸기', '탐스러운 과일은 딸 태몽으로 자주 풀이돼요.'],
  ['용·큰 뱀', '큰 인물이 될 아기 태몽으로 유명해요. 성별과 상관없는 길몽으로 보기도 해요.'],
  ['꽃·나비', '곱고 섬세한 기운이라 딸 태몽으로 많이 풀이돼요.'],
  ['금반지·보석', '금붙이는 아들, 반짝이는 보석·귀걸이는 딸이라는 속설이 있어요.'],
  ['거북이·잉어', '건강하고 오래 사는 기운이라 듬직한 아들 태몽으로 자주 이야기돼요.'],
  ['고추·무', '전통 속설에서 대표적인 아들 태몽이에요.'],
  ['달·별·무지개', '맑고 밝은 기운이라 딸 태몽으로 많이 풀이돼요.'],
];

const Chinese = () => {
  const [age, setAge] = useState(30);
  const [mon, setMon] = useState(1);
  const [done, setDone] = useState(false);
  const sum = age + mon, boy = sum % 2 === 1;
  return (
    <>
      <label className="block text-[13px] font-bold mt-2 mb-1.5">엄마 한국 나이: {age}세</label>
      <input type="range" min={18} max={45} value={age} onChange={e => { setAge(+e.target.value); setDone(false); }} className="w-full accent-[#D15B2E]" />
      <label className="block text-[13px] font-bold mt-3 mb-1.5">임신한 달 (음력 기준)</label>
      <select value={mon} onChange={e => { setMon(+e.target.value); setDone(false); }} className="w-full p-2.5 border border-[#1E1E1E] rounded-md bg-white">
        {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}월</option>)}
      </select>
      <button onClick={() => setDone(true)} className="w-full mt-4 p-3 bg-[#D15B2E] text-white border border-[#1E1E1E] rounded-md font-extrabold">결과 보기 →</button>
      {done && <div className={res}><b className="block text-xl">속설로는 {boy ? '아들' : '딸'} 기운이에요</b><span className="text-[13px]">나이 {age} + 임신한 달 {mon} = {sum} ({boy ? '홀수 → 아들' : '짝수 → 딸'})</span></div>}
    </>
  );
};

const Quiz = () => {
  const [ans, setAns] = useState<Record<number, 'b' | 'g'>>({});
  const v = Object.values(ans), n = v.length, g = v.filter(x => x === 'g').length;
  const gp = n ? Math.round(g / n * 100) : 0;
  return (
    <>
      {QUIZ.map(([q, b, gl], i) => (
        <div key={q} className={`py-3 ${i ? 'border-t border-[#D8D1C5]' : ''}`}>
          <div className="text-sm font-bold mb-2">{i + 1}. {q}</div>
          <div className="grid grid-cols-2 gap-2">
            <button className={opt(ans[i] === 'b')} onClick={() => setAns({ ...ans, [i]: 'b' })}>{b}</button>
            <button className={opt(ans[i] === 'g')} onClick={() => setAns({ ...ans, [i]: 'g' })}>{gl}</button>
          </div>
        </div>
      ))}
      <div className={res}>
        {n ? <><b className="block text-xl">딸 기운 {gp}% · 아들 기운 {100 - gp}%</b><span className="text-[13px]">{n}/5개 선택 · 속설 기준 재미 비율이에요</span></>
          : <><b className="block text-lg">위 5가지를 눌러 보세요</b><span className="text-[13px]">고를 때마다 비율이 바로 바뀌어요</span></>}
      </div>
    </>
  );
};

const Dream = () => {
  const [k, setK] = useState(-1);
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {DREAMS.map(([t], i) => <button key={t} className={opt(k === i)} onClick={() => setK(i)}>{t}</button>)}
      </div>
      <div className={res}>
        {k < 0 ? <><b className="block text-lg">태몽 키워드를 골라 보세요</b><span className="text-[13px]">옛 속설 풀이를 보여 드려요</span></>
          : <><b className="block text-xl">{DREAMS[k][0]} 태몽</b><span className="text-[13px]">{DREAMS[k][1]}</span></>}
      </div>
    </>
  );
};

const Nub = () => {
  const [src, setSrc] = useState('');
  const [sp, setSp] = useState(0);
  const [nb, setNb] = useState(-32);
  const [pt, setPt] = useState({ x: 30, y: 60 });
  const [flip, setFlip] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const diff = Math.abs(sp - nb);
  const move = (e: React.PointerEvent) => {
    if (!drag.current || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    setPt({ x: Math.min(95, Math.max(5, (e.clientX - r.left) / r.width * 100)), y: Math.min(95, Math.max(5, (e.clientY - r.top) / r.height * 100)) });
  };
  const line = 'absolute left-0 top-0 w-[160px] h-[3px] origin-left -translate-y-1/2';
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer bg-[#F6E596] border border-[#1E1E1E] rounded-md px-4 py-2 text-sm font-extrabold">
          초음파 사진 고르기
          <input type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { if (src) URL.revokeObjectURL(src); setSrc(URL.createObjectURL(f)); } }} />
        </label>
        <button onClick={() => setFlip(!flip)} className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-md px-4 py-2 text-sm font-bold">아기 방향 좌우 반전 ⇄</button>
      </div>
      <div ref={stage} onPointerMove={move} onPointerUp={() => (drag.current = false)} onPointerLeave={() => (drag.current = false)}
        className="relative w-full h-[260px] mt-2.5 bg-[#1E1E1E] border border-[#1E1E1E] rounded-md overflow-hidden flex items-center justify-center text-[#ddd] text-sm text-center px-4 touch-none select-none">
        {src ? <img src={src} alt="초음파 미리보기" draggable={false} className="w-full h-full object-contain pointer-events-none" /> : <span>11~14주 초음파 옆모습 사진을 골라 주세요</span>}
        <div className="absolute" style={{ left: `${pt.x}%`, top: `${pt.y}%`, transform: flip ? 'scaleX(-1)' : undefined }}>
          <div className={`${line} bg-[#6EE7B7] pointer-events-none`} style={{ transform: `rotate(${sp}deg)` }} />
          <div className={`${line} bg-[#F6E596] pointer-events-none`} style={{ transform: `rotate(${nb}deg)` }} />
          <div onPointerDown={e => { drag.current = true; (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); }}
            className="absolute -left-3 -top-3 w-6 h-6 rounded-full bg-white border-2 border-[#D15B2E] cursor-move" />
        </div>
      </div>
      <p className="mt-1.5 text-xs text-[#555]">흰 점을 끌어서 기준점을 옮기고, 아기가 반대쪽을 보면 좌우 반전을 눌러요.</p>
      <label className="block text-[13px] font-bold mt-3 mb-1.5">초록선(아기 척추 기준선): {sp}°</label>
      <input type="range" min={-45} max={45} value={sp} onChange={e => setSp(+e.target.value)} className="w-full accent-[#00704A]" />
      <label className="block text-[13px] font-bold mt-3 mb-1.5">노란선(결절 방향): {nb}°</label>
      <input type="range" min={-65} max={25} value={nb} onChange={e => setNb(+e.target.value)} className="w-full accent-[#D15B2E]" />
      <p className="mt-2 text-[13px] font-bold text-[#00704A]">
        두 선의 각도 차이 {diff}° → {diff >= 30 ? "30° 이상 위로 향하면 '아들 각도'로 보는 편이에요." : "척추와 거의 나란하면(30° 미만) '딸 각도'로 보는 편이에요."}
      </p>
      <p className="mt-1 text-xs text-[#555]">사진은 이 기기 안에서만 보여요. 서버로 보내거나 저장하지 않아요.</p>
    </>
  );
};

const SUBS = [
  ['중국식 성별 달력', '엄마 한국 나이와 임신한 달을 더해 홀수면 아들, 짝수면 딸로 보는 속설이에요.'],
  ['입덧·배 모양 속설 5문답', '요즘 느끼는 증상을 고르면 속설 기준 비율로 보여 드려요.'],
  ['태몽 키워드 해몽', '꿈에서 가장 기억에 남는 대상을 골라 보세요.'],
  ['12~13주 각도법 셀프 측정기', '초음파 사진 위에 척추선과 결절선을 직접 맞춰 보는 도구예요.'],
];

const TIPS: { t: string; faq: string[][] }[] = [
  { t: '엄마 나이와 임신한 달을 더해 아들·딸을 점쳐 보는 오래된 표예요. ==의학적 근거는 없으니 재미로만 즐겨 주세요.==',
    faq: [['맞을 확률이 높나요?', '아니요. 근거가 확인되지 않은 속설이라 반반 정도로 생각하면 돼요.'],
      ['성별은 언제 알 수 있나요?', '병원 초음파나 검사로 알 수 있어요. 시기는 담당 의사와 상의해 보세요.'],
      ['나이는 만 나이로 넣나요?', '옛 속설이라 한국 나이로 넣는 방식이에요.']] },
  { t: '입덧, 배 모양, 음식 취향 등 임신 중 몸의 변화로 성별을 추측하는 대표적인 속설을 모았어요. ==호르몬과 체형 영향이 커서 재미로만 확인해 주세요.==',
    faq: [['입덧이 심하면 정말 딸인가요?', '입덧 정도는 사람마다, 임신마다 크게 달라요. 성별을 판단할 근거로 보기는 어려워요.'],
      ['배 모양이 뾰족하면 아들인가요?', '배 모양은 엄마 체형과 근육, 아기 위치에 따라 달라져요. 성별과의 관계는 확인되지 않았어요.'],
      ['태아 심박수로도 구분할 수 있나요?', '심박수는 주수와 측정 시점에 따라 계속 바뀌어서 성별을 구분하는 기준이 되지 못해요.']] },
  { t: '예로부터 전해지는 과일·동물·자연물 태몽 풀이를 바탕으로 가볍게 풀어보는 해몽이에요. ==집안과 지역마다 해석이 다를 수 있어요.==',
    faq: [['태몽은 꼭 엄마만 꾸나요?', '아니요. 아빠나 할머니 등 가족이 꾼 꿈도 태몽으로 이야기하는 경우가 많아요.'],
      ['태몽이 아예 없으면 어떡하나요?', '태몽을 꾸지 않거나 기억나지 않는 경우도 흔해요. 아기와는 아무 관계가 없으니 걱정하지 않아도 돼요.'],
      ['같은 꿈도 상황에 따라 풀이가 다른가요?', '네. 꿈의 분위기, 색깔, 집안 풀이 방식에 따라 다르게 보기도 해요.']] },
  { t: '11~14주 초음파 옆모습에서 생식기 결절(넙)이 척추와 이루는 각도가 30도 이상이면 아들, 그 아래면 딸로 보는 이론이에요. ==초음파 각도에 따라 오차가 큽니다.==',
    faq: [['몇 주 차 초음파 사진이 가장 잘 보이나요?', '이 이론은 11~14주 옆모습 사진을 기준으로 해요. 아기 몸 전체가 옆으로 또렷하게 보이는 사진이 좋아요.'],
      ['아기가 반대쪽을 보고 있으면 어떻게 하나요?', '측정기의 \'아기 방향 좌우 반전\' 버튼을 누르면 사진을 뒤집어서 맞출 수 있어요.'],
      ['올린 초음파 사진은 서버에 저장되나요?', '아니요. 사진은 내 기기 화면 안에서만 보여요. 서버로 보내거나 저장하지 않아요.']] },
];
const rich = (t: string) => t.split(/(==[^=]+==)/).map((x, k) => x.startsWith('==') ? <span key={k} className="rp-hl">{x.slice(2, -2)}</span> : x);

const GenderHub = () => {
  const [tab, setTab] = useState(0);
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
  const fromQ = (k: string) => ({ boy: '아들', girl: '딸' } as Record<string, string>)[q?.get(k) || ''] || '';
  const [mom, setMom] = useState(() => fromQ('mom'));
  const [dad, setDad] = useState(() => fromQ('dad'));
  const [note, setNote] = useState('');
  const [card, setCard] = useState<{ url: string; name: string } | null>(null);
  const saveFile = async () => {
    if (!card) return;
    try {
      const f = new File([await (await fetch(card.url)).blob()], card.name, { type: 'image/png' });
      if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: '우리 집 성별 내기' }); return; }
    } catch { /* 공유 취소 */ return; }
    const a = document.createElement('a'); a.download = card.name; a.href = card.url; a.click();
  };
  const [week, setWeek] = useState(() => {
    if (q?.get('w')) return q.get('w')!;
    try {
      const w = +(localStorage.getItem('rp_preg_week') || 0), at = +(localStorage.getItem('rp_preg_week_at') || 0);
      const now = w + Math.floor((Date.now() - at) / (7 * 86400000));
      return w && at && now >= 4 && now <= 42 ? String(now) : '';
    } catch { return ''; }
  });
  const code = (v: string) => (v === '아들' ? 'boy' : 'girl');
  const saveCard = () => {
    const W = 1200, H = 675, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d')!, INK = '#3B2F2A', sans = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    const d = new Date(), no = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    x.fillStyle = '#F6F0E4'; x.fillRect(0, 0, W, H);
    x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(34, 34, W - 68, H - 68);
    x.lineWidth = 1.5; x.strokeRect(48, 48, W - 96, H - 96);
    x.fillStyle = '#F6F0E4'; for (const cx of [34, W - 34]) { x.beginPath(); x.arc(cx, H / 2, 34, 0, Math.PI * 2); x.fill(); x.lineWidth = 3; x.stroke(); }
    x.setLineDash([3, 7]); x.lineWidth = 2; x.beginPath(); x.moveTo(92, 60); x.lineTo(92, H - 60); x.moveTo(W - 92, 60); x.lineTo(W - 92, H - 60); x.moveTo(150, 555); x.lineTo(W - 150, 555); x.stroke(); x.setLineDash([]);
    x.textAlign = 'center'; x.fillStyle = INK;
    x.font = '500 26px Georgia,"Times New Roman",serif'; x.fillText(`BABY PREDICTION TICKET · ${no.slice(0, 4)}.${no.slice(4, 6)}.${no.slice(6)} 발급${week ? ` · 임신 ${week}주` : ''}`, W / 2, 105);
    x.font = `900 60px ${sans}`; x.fillText('우리 집 성별 내기 기록표', W / 2, 180);
    x.lineWidth = 1.5; x.beginPath(); x.moveTo(470, 212); x.lineTo(570, 212); x.moveTo(630, 212); x.lineTo(730, 212); x.stroke();
    x.font = `26px ${sans}`; x.fillText('✦', W / 2, 222);
    const panel = (px: number, col: string, who: string, v: string) => {
      x.strokeStyle = col; x.lineWidth = 4; x.strokeRect(px, 262, 420, 255); x.lineWidth = 1.5; x.strokeRect(px + 12, 274, 396, 231);
      x.beginPath(); x.moveTo(px + 12, 335); x.lineTo(px + 408, 335); x.stroke();
      x.fillStyle = col; x.font = `800 36px ${sans}`; x.fillText(`${who} 예상`, px + 210, 318);
      ['아들', '딸'].forEach((t, k) => {
        const bx = px + 32 + k * 190, on = v === t;
        x.globalAlpha = on ? 1 : 0.35; x.strokeStyle = col; x.lineWidth = 2;
        x.beginPath(); x.roundRect(bx, 352, 166, 134, 12); x.stroke();
        x.fillStyle = col; x.font = `900 ${on ? 62 : 54}px ${sans}`; x.fillText(t, bx + 83, 440);
        if (on) {
          x.lineWidth = 4; x.beginPath(); x.arc(bx + 83, 419, 70, 0, Math.PI * 2); x.stroke();
          x.lineWidth = 1.5; x.beginPath(); x.arc(bx + 83, 419, 62, 0, Math.PI * 2); x.stroke();
          x.save(); x.translate(bx + 83, 470); x.rotate(-0.12); x.fillStyle = '#F6F0E4'; x.fillRect(-60, -18, 120, 26);
          x.fillStyle = col; x.font = `800 18px ${sans}`; x.fillText(`★ ${who} PICK ★`, 0, 0); x.restore();
        }
        x.globalAlpha = 1;
      });
    };
    panel(150, '#2E5A7B', '엄마', mom); panel(630, '#C0463B', '아빠', dad);
    x.fillStyle = INK; x.font = `600 28px ${sans}`; x.fillText('출산 후 성지순례 예약 · 더리얼픽 (therealpick.com)', W / 2, 598);
    setCard({ url: c.toDataURL('image/png'), name: `우리집-성별내기-${no}.png` });
  };
  const share = async () => {
    const u = new URL(location.href); u.search = '';
    if (mom) u.searchParams.set('mom', code(mom)); if (dad) u.searchParams.set('dad', code(dad)); if (week) u.searchParams.set('w', week);
    const url = u.toString();
    try {
      if (navigator.share) { await navigator.share({ title: '우리 집 성별 내기', text: `엄마는 ${mom || '?'}, 아빠는 ${dad || '?'}! 결과 나오면 확인해요`, url }); return; }
    } catch { return; }
    await navigator.clipboard?.writeText(url); setNote('링크가 복사되었습니다. 카톡 대화창에 붙여 넣어 주세요.');
  };
  const Panel = [Chinese, Quiz, Dream, Nub][tab];
  const pick = (v: string, set: (s: string) => void) => (
    <div className="rp-bet-btns">
      {['아들', '딸'].map(x => <button key={x} type="button" className={`rp-keycap ${x === '아들' ? 'rp-boy' : 'rp-girl'} ${v === x ? 'is-selected' : ''}`} onClick={() => set(x)}>
        <span>{x}</span>{v === x && <span className="rp-pick-stamp rp-stamp">PICK</span>}</button>)}
    </div>
  );
  return (
    <div className="space-y-4">
      <style>{`@keyframes rpStamp{0%{transform:scale(2.2) rotate(-8deg);opacity:0}60%{transform:scale(.9) rotate(-8deg);opacity:1}100%{transform:scale(1) rotate(-8deg)}}.rp-stamp{animation:rpStamp .35s ease-out}
.rp-bet-board{display:flex;flex-direction:column;margin-top:16px}
.rp-bet-box{background:#FAF8F3;border:1.5px solid #1E1E1E;border-radius:14px;padding:16px 14px;min-width:0}
.rp-bet-who{font-size:14px;font-weight:700;text-align:center;margin-bottom:12px}
.rp-vs-divider{display:flex;justify-content:center;align-items:center;height:16px;position:relative;z-index:2}
.rp-vs-badge{background:#1E1E1E;color:#FAF8F3;font-size:12px;font-weight:800;letter-spacing:.06em;padding:4px 12px;border-radius:999px;border:2px solid #FAF8F3}
.rp-bet-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.rp-keycap{position:relative;min-height:50px;border:1.5px solid #1E1E1E;border-bottom:5px solid #1E1E1E;border-radius:12px;font-size:15px;font-weight:700;color:#1E1E1E;cursor:pointer;transition:transform .08s ease,border-bottom-width .08s ease,background-color .15s ease;box-shadow:none;word-break:keep-all}
.rp-keycap.rp-boy{background:#EDF4F8}.rp-keycap.rp-girl{background:#FDF0EB}
.rp-keycap:active{transform:translateY(2px);border-bottom-width:3px}
.rp-keycap.is-selected{transform:translateY(2px);border-bottom-width:2px}
.rp-keycap.rp-boy.is-selected{background:#A9C2D1;color:#1E1E1E}
.rp-keycap.rp-girl.is-selected{background:#D15B2E;color:#FAF8F3}
.rp-pick-stamp{position:absolute;top:-10px;right:8px;background:#FAF8F3;color:#D15B2E;border:1.5px solid #D15B2E;border-radius:999px;font-size:11px;font-weight:800;padding:1px 8px;transform:rotate(-8deg)}
.rp-cta{border:1.5px solid #1E1E1E;border-bottom:4px solid #1E1E1E;border-radius:12px;padding:12px;font-weight:800;transition:transform .08s ease,border-bottom-width .08s ease}
.rp-cta:active:not(:disabled){transform:translateY(2px);border-bottom-width:2px}`}</style>
      <div className={`grid grid-cols-2 md:grid-cols-4 border border-[#1E1E1E] rounded-lg overflow-hidden bg-[#FAF8F3]`}>
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} className={`py-3 px-1.5 text-[13px] border-[#1E1E1E] ${i % 2 === 0 ? 'border-r' : 'md:border-r'} ${i < 2 ? 'border-b md:border-b-0' : ''} ${i === 3 ? 'md:border-r-0' : ''} ${tab === i ? 'bg-[#F6E596] font-extrabold' : 'font-bold'}`}>{t}</button>
        ))}
      </div>
      <section className={`${box} p-5`}>
        <h2 className="text-lg font-extrabold">{SUBS[tab][0]}</h2>
        <p className="text-[13px] text-[#555] mt-1 mb-3">{SUBS[tab][1]}</p>
        <Panel />
      </section>

      <section className={`${box} p-5`}>
        <span className="inline-block bg-[#F6E596] border border-[#1E1E1E] rounded-full px-2.5 py-0.5 text-xs font-extrabold">우리 집 성별 내기</span>
        <h3 className="mt-2 font-extrabold text-[17px]">엄마·아빠 예상 남기고 카톡으로 보내 두기</h3>
        <div className="rp-bet-board">
          <div className="rp-bet-box"><div className="rp-bet-who">엄마의 직감</div>{pick(mom, setMom)}</div>
          <div className="rp-vs-divider" aria-hidden="true"><span className="rp-vs-badge">VS</span></div>
          <div className="rp-bet-box"><div className="rp-bet-who">아빠의 직감</div>{pick(dad, setDad)}</div>
        </div>
        {mom && dad && <p className="mt-3 text-center text-sm font-bold">{mom === dad ? `엄마·아빠 둘 다 ${mom}! 결과 나오면 다시 확인해 봐요.` : `엄마는 ${mom}, 아빠는 ${dad}. 누가 맞을지 남겨 두세요!`}</p>}
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <label htmlFor="rpPregWeek" className="text-[13px] font-bold">임신 주수 (선택)</label>
          <input id="rpPregWeek" type="number" min={4} max={42} placeholder="예: 12" value={week}
            onChange={e => setWeek(e.target.value === '' ? '' : String(Math.min(42, Math.max(4, +e.target.value))))}
            className="w-[90px] px-2.5 py-2 border border-[#1E1E1E] rounded-md bg-white text-[13px]" />
          <span className="text-xs text-[#666]">주 차 기록 (비워 두면 날짜만 표시돼요)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
          <button onClick={saveCard} disabled={!mom || !dad} className="rp-cta bg-[#D15B2E] text-white disabled:opacity-50">도장 티켓 이미지 저장 (PNG)</button>
          <button onClick={share} disabled={!mom || !dad} className="rp-cta bg-[#F6E596] disabled:opacity-50">카톡으로 링크 공유</button>
        </div>
        {card && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setCard(null)}>
            <div className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg p-4 w-full max-w-xl" onClick={e => e.stopPropagation()}>
              <img src={card.url} alt="우리 집 성별 내기 도장 티켓" className="w-full border border-[#1E1E1E] rounded" />
              <p className="mt-2 text-center text-[13px] text-[#555]">휴대폰은 사진을 길게 눌러 '사진에 저장'해도 돼요.</p>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <button onClick={saveFile} className="bg-[#D15B2E] text-white border border-[#1E1E1E] rounded-md py-3 font-extrabold">저장·공유하기</button>
                <button onClick={() => setCard(null)} className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-md py-3 font-bold">닫기</button>
              </div>
            </div>
          </div>
        )}
        {note && <p className="mt-2 text-center text-[13px] text-[#00704A] font-bold">{note}</p>}
      </section>

      <section className={`${box} p-5`}>
        <span className="inline-block bg-[#F6E596] border border-[#1E1E1E] rounded-full px-2.5 py-0.5 text-xs font-extrabold">{TABS[tab]}</span>
        <h2 className="mt-2 font-extrabold text-lg">이렇게 계산해요</h2>
        <p className="mt-1 text-[15px] leading-7 text-[#333]">{rich(TIPS[tab].t)}</p>
        <h3 className="mt-5 font-extrabold text-[16px]">자주 묻는 질문</h3>
        <div className="mt-1 divide-y divide-[#1E1E1E] border-y border-[#1E1E1E]">
          {TIPS[tab].faq.map(([q2, a2]) => (
            <details key={q2} className="py-3"><summary className="font-bold text-[15px] cursor-pointer">{q2}</summary><p className="mt-1.5 text-[14px] leading-7">{a2}</p></details>
          ))}
        </div>
      </section>
      <section className={`${box} p-5 text-[14px] leading-7 text-[#333]`}>
        <h3 className="font-extrabold text-base text-[#1E1E1E] mb-2">성별 속설과 각도법, 실제로 얼마나 맞을까?</h3>
        <p><span className="rp-kwd">중국식 성별 달력</span>은 엄마 나이와 임신한 달을 더해 아들·딸을 점치는 오래된 이야기예요. 나라마다 표가 조금씩 다르고, 한국 나이와 음력 달을 쓰는지에 따라서도 결과가 바뀌어요. <span className="rp-hl">과학적으로 맞는다는 근거는 확인되지 않았어요.</span></p>
        <p className="mt-2"><span className="rp-kwd">입덧 세기, 당기는 음식, 배 모양, 피부 변화</span> 같은 속설도 마찬가지예요. 이런 변화는 임신 중 호르몬, 엄마의 체형, 첫째인지 둘째인지, 아기 위치 등 여러 이유로 생겨서 성별과 바로 연결하기 어려워요. 태아 심박수가 140회보다 빠르면 딸이라는 이야기도 널리 퍼져 있지만, <span className="rp-hl">심박수는 주수와 측정 시점에 따라 계속 바뀌어요.</span></p>
        <p className="mt-2"><span className="rp-kwd">태몽</span>은 아기를 기다리는 가족의 마음이 담긴 문화예요. 같은 꿈도 집안과 지역마다 풀이가 다르니 <span className="rp-hl">정답을 찾기보다 이야기 나누는 재미로 즐겨 주세요.</span></p>
        <p className="mt-2"><span className="rp-kwd">각도법(넙 이론)</span>은 11~14주 초음파 옆모습에서 생식기 결절이 척추와 이루는 각도를 보는 방법이에요. 아기 자세, 사진 각도, 화질에 따라 선을 긋는 위치가 달라지기 쉬워서 같은 사진도 사람마다 다르게 볼 수 있어요. <span className="rp-hl">정확한 성별은 병원 진료에서 확인하는 것이 가장 확실해요.</span></p>
        <p className="mt-3 text-xs text-[#666]">※ 이 페이지의 모든 테스트와 측정기는 재미와 참고용이며, 의학적 진단이 아니에요.</p>
      </section>
      <section className="bg-[#A9C2D1] border border-[#1E1E1E] rounded-lg p-5 flex flex-wrap items-center justify-between gap-3.5">
        <div>
          <span className="inline-block bg-[#F6E596] border border-[#1E1E1E] rounded-full px-2.5 py-0.5 text-xs font-extrabold">아기연구소</span>
          <h3 className="mt-1.5 font-extrabold text-lg">아들이든 딸이든, 우리 아기 누구 닮았을까?</h3>
          <p className="text-[13px] mt-1">엄마·아빠 정보로 우리 가족 관계와 아기 이름을 무료로 살펴보세요.</p>
        </div>
        <a href="https://agi-lab.agi-lab-server.workers.dev/?ref=therealpick" target="_blank" rel="noopener" className="bg-[#D15B2E] text-white border border-[#1E1E1E] rounded-md px-4 py-2.5 font-extrabold text-sm">무료로 보기 →</a>
      </section>

    </div>
  );
};
export default GenderHub;
