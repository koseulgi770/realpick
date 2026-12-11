import { useEffect, useState } from 'react';
import { ArrowRight, Milk, ClipboardList } from 'lucide-react';

const months: { m: string; grow: string; care: string; todo: string }[] = [
  { m: '0개월', grow: '밝고 어두운 것을 구분하고 큰 소리에 놀라요. 하루 대부분을 자요.', care: '2~3시간마다 수유, 하루 16시간 안팎 수면', todo: '출생신고(1개월 안), B형간염 2차·BCG 접종' },
  { m: '1개월', grow: '엎드리면 잠깐 고개를 들고, 얼굴을 바라보기 시작해요.', care: '수유 간격이 조금씩 일정해져요', todo: '1차 영유아검진 준비(생후 14~35일)' },
  { m: '2개월', grow: '눈을 맞추며 웃는 "사회적 미소"가 나와요.', care: '밤에 조금 길게 자는 아기가 생겨요', todo: 'DTaP·소아마비·Hib·폐렴구균·로타 1차 접종' },
  { m: '3개월', grow: '엎드려서 고개를 오래 들고, 손을 입으로 가져가요.', care: '낮잠 3~4번, 수유량이 늘어요', todo: '터미타임을 하루 여러 번 짧게' },
  { m: '4개월', grow: '소리 내어 웃고, 뒤집기를 시도해요.', care: '침이 많아지고 손을 빨아요', todo: '2차 접종, 4~6개월 2차 영유아검진' },
  { m: '5개월', grow: '뒤집기가 능숙해지고 물건을 손으로 잡아요.', care: '낮과 밤 수면 패턴이 자리 잡아요', todo: '이유식 도구 미리 준비' },
  { m: '6개월', grow: '받쳐 주면 앉고, 낯가림이 시작될 수 있어요.', care: '초기 이유식 시작(쌀미음부터)', todo: '3차 접종, 독감 접종(시즌이면)' },
  { m: '7개월', grow: '혼자 잠깐 앉고, 물건을 한 손에서 다른 손으로 옮겨요.', care: '이유식 하루 1~2번', todo: '바닥 안전 점검(콘센트·모서리)' },
  { m: '8개월', grow: '배밀이·기기를 시작하고 "엄마, 아빠" 같은 소리를 내요.', care: '중기 이유식(무른 알갱이)', todo: '안전문·서랍 잠금 준비' },
  { m: '9개월', grow: '잡고 일어서고, 작은 물건을 손가락으로 집어요.', care: '이유식 하루 2~3번', todo: '9~12개월 3차 영유아검진' },
  { m: '10개월', grow: '가구를 잡고 옆으로 걷고, "안녕" 같은 몸짓을 따라 해요.', care: '후기 이유식, 손으로 집어 먹기', todo: '컵으로 마시기 연습' },
  { m: '11개월', grow: '혼자 잠깐 서 있고, 간단한 말을 알아들어요.', care: '어른과 비슷한 식사 시간으로', todo: '첫돌 준비(돌잔치·촬영)' },
  { m: '12개월', grow: '첫걸음을 떼는 아기가 많고, 의미 있는 단어 1~2개를 말해요.', care: '완료기 이유식, 생우유 시작 가능', todo: 'MMR·수두·A형간염 등 돌 접종' },
];

const checklist: [string, string[]][] = [
  ['꼭 필요한 것', ['배냇저고리 3~4벌', '속싸개·겉싸개', '기저귀·물티슈', '젖병·젖병 세정제', '분유 또는 수유 용품', '아기 침대 또는 범퍼침대', '신생아 카시트', '아기 욕조·체온계']],
  ['있으면 편한 것', ['젖병 소독기', '아기 띠', '유모차', '기저귀 갈이대', '모빌', '수유 쿠션']],
  ['없어도 되는 것', ['비싼 신생아 신발', '많은 양의 신생아 옷', '젖병 워머(전자레인지로 대체)']],
];

const careTag = ['16시간', '수유 간격', '밤잠', '낮잠 3~4번', '침 많아짐', '수면 패턴', '이유식 시작', '하루 1~2번', '중기 이유식', '하루 2~3번', '후기 이유식', '식사 시간', '완료기'];
const todoTag: string[][] = [['필수', '생후 1개월 내'], ['검진', '14~35일'], ['접종'], ['놀이'], ['접종', '검진'], ['준비'], ['접종'], ['안전'], ['안전'], ['검진'], ['연습'], ['첫돌'], ['접종']];

const KEY = 'realpick-prep-check';
const Pill = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => (
  <button onClick={onClick} className={`shrink-0 rounded-md border border-[#1E1E1E] px-4 py-2 text-sm font-medium ${on ? 'bg-[#00704A] text-white' : 'bg-[#FAF8F3] text-[#1E1E1E]'}`}>{children}</button>
);
const Badge = ({ c, children }: { c?: boolean; children: React.ReactNode }) => (
  <span className={`rounded-md border border-[#1E1E1E] px-2 py-0.5 text-xs font-medium text-[#1E1E1E] ${c ? 'bg-[#F6E596]' : 'bg-[#FAF8F3]'}`}>{children}</span>
);

const HomeExtras = ({ namingUrl }: { namingUrl: string }) => {
  const [mi, setMi] = useState(0);
  const [tab, setTab] = useState(0);
  const [more, setMore] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* 무시 */ }
  }, []);
  const toggle = (t: string) => {
    const next = done.includes(t) ? done.filter(x => x !== t) : [...done, t];
    setDone(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* 무시 */ }
  };
  const cur = months[mi];
  const total = checklist.reduce((n, [, items]) => n + items.length, 0);
  const items = checklist[tab][1];
  const shown = more ? items : items.slice(0, 6);
  const rows: [React.ReactNode, string, string, React.ReactNode][] = [
    [<img src={`/images/months/m${mi}.jpg`} alt={`${cur.m} 아기 그림`} className="w-full h-full object-cover" />, 'bg-[#F6E596]', '이만큼 자라요', null],
    [<Milk size={26} strokeWidth={1} />, 'bg-[#A9C2D1]', '수유·수면', <Badge c>{careTag[mi]}</Badge>],
    [<ClipboardList size={26} strokeWidth={1} />, 'bg-[#FAF8F3]', '이 달에 챙길 것', <>{todoTag[mi].map((t, i) => <Badge key={t} c={i === 0}>{t}</Badge>)}</>],
  ];
  const texts = [cur.grow, cur.care, cur.todo];

  return (
    <>
      <section className="space-y-8">
        <div id="month-guide" className="scroll-mt-4">
          <h2 className="text-lg font-bold [word-break:keep-all] mb-3 text-[#1E1E1E]">월령별 발달</h2>
          <div className="flex gap-2 overflow-x-auto pb-3 -mx-4 px-4">
            {months.map((x, i) => <Pill key={x.m} on={i === mi} onClick={() => setMi(i)}>{x.m}</Pill>)}
          </div>
          <div className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg p-5 md:p-6">
            {rows.map(([icon, bg, title, badge], i) => (
              <div key={title} className={`flex gap-4 py-4 ${i ? 'border-t border-[#1E1E1E]' : 'pt-0'}`}>
                <div className={`w-14 h-14 rounded-md border border-[#1E1E1E] ${bg} shrink-0 flex items-center justify-center text-2xl overflow-hidden`}>{icon}</div>
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-bold text-[#1E1E1E]">{title}{badge}</p>
                  <p className="text-[15px] text-[#333333] mt-1 leading-relaxed">{texts[i]}</p>
                </div>
              </div>
            ))}
            <p className="border-t border-[#1E1E1E] pt-3 text-xs text-[#555555]">ⓘ 아기마다 빠르고 늦을 수 있어요. 걱정되면 소아과에 물어보세요.</p>
          </div>
        </div>

        <div id="prep-check" className="scroll-mt-4">
          <h2 className="text-lg font-bold [word-break:keep-all] mb-3 text-[#1E1E1E]">출산 준비물 체크리스트</h2>
          <div className="flex justify-between text-sm mb-2"><span className="text-[#333333]">준비 진행도</span><span><b className="text-[#00704A]">{done.length}</b> / {total}</span></div>
          <div className="h-2.5 border border-[#1E1E1E] bg-[#FAF8F3] overflow-hidden mb-4"><div className="h-full bg-[#00704A] transition-all" style={{ width: `${(done.length / total) * 100}%` }} /></div>
          <div className="flex gap-2 overflow-x-auto mb-4">
            {checklist.map(([t], i) => <Pill key={t} on={i === tab} onClick={() => { setTab(i); setMore(false); }}>{i === tab ? '✓ ' : ''}{t}</Pill>)}
          </div>
          <div className="flex flex-col gap-2.5">
            {shown.map(t => {
              const on = done.includes(t);
              return (
                <button key={t} onClick={() => toggle(t)} className={`flex items-center gap-3 rounded-md border border-[#1E1E1E] p-4 text-left ${on ? 'bg-[#F6E596]' : 'bg-[#FAF8F3]'}`}>
                  <span className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-white text-sm border border-[#1E1E1E] ${on ? 'bg-[#00704A]' : 'bg-[#FAF8F3]'}`}>{on ? '✓' : ''}</span>
                  <span className="text-[16px] text-[#1E1E1E]">{t}</span>
                </button>
              );
            })}
          </div>
          {items.length > 6 && !more && <button onClick={() => setMore(true)} className="w-full mt-3 py-3 text-sm border border-[#1E1E1E] rounded-md bg-[#FAF8F3]">더 보기 →</button>}
          <p className="text-xs text-[#555555] mt-3">체크한 내용은 이 기기에만 저장돼요.</p>
        </div>
      </section>

      <a href={namingUrl} rel="noopener" className="flex justify-between items-center rounded-lg border border-[#1E1E1E] bg-[#00704A] text-white font-bold px-6 py-5">
        <span>아기 이름, 아직 고민 중이라면</span>
        <span className="inline-flex items-center gap-1">이름 짓기 <ArrowRight className="w-4 h-4" /></span>
      </a>
    </>
  );
};

export default HomeExtras;
