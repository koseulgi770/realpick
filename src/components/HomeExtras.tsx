import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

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

const KEY = 'realpick-prep-check';

const HomeExtras = ({ namingUrl }: { namingUrl: string }) => {
  const [mi, setMi] = useState(0);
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

  return (
    <>
      <section>
        <h2 className="text-lg font-bold mb-3">월령별 발달</h2>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {months.map((x, i) => (
            <button key={x.m} onClick={() => setMi(i)}
              className={`shrink-0 rounded-full px-3 py-1 text-sm border ${i === mi ? 'bg-primary text-primary-foreground border-primary' : 'border-primary/40 text-primary'}`}>
              {x.m}
            </button>
          ))}
        </div>
        <div className="bg-card border rounded-xl p-4 space-y-3 mt-1">
          <img src={`/images/months/m${mi}.jpg`} alt={`${cur.m} 아기 그림`} className="w-40 h-40 mx-auto rounded-2xl object-cover" />
          <p className="text-center"><span className="inline-block rounded-full bg-[#f6dfe3] text-[#c9506a] text-sm font-semibold px-3 py-1">{cur.m}이면</span></p>
          <div><p className="text-xs text-primary font-semibold">이만큼 자라요</p><p>{cur.grow}</p></div>
          <div><p className="text-xs text-primary font-semibold">수유·수면</p><p>{cur.care}</p></div>
          <div><p className="text-xs text-primary font-semibold">이 달에 챙길 것</p><p>{cur.todo}</p></div>
          <p className="text-xs text-muted-foreground">아기마다 빠르고 늦을 수 있어요. 걱정되면 영유아검진 때 소아과에 물어보세요.</p>
        </div>
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-lg font-bold">출산 준비물 체크리스트</h2>
          <span className="text-sm text-muted-foreground">{done.length}/{total}</span>
        </div>
        <div className="bg-card border rounded-xl p-4 space-y-4">
          {checklist.map(([title, items]) => (
            <div key={title}>
              <p className="text-sm font-semibold text-primary mb-2">{title}</p>
              <div className="grid grid-cols-2 gap-2">
                {items.map(t => (
                  <label key={t} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={done.includes(t)} onChange={() => toggle(t)} className="accent-[#e8704f] w-4 h-4" />
                    <span className={done.includes(t) ? 'line-through text-muted-foreground' : ''}>{t}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">체크한 내용은 이 기기에만 저장돼요.</p>
        </div>
      </section>

      <a href={namingUrl} rel="noopener" className="flex justify-between items-center rounded-2xl bg-primary text-primary-foreground font-semibold px-6 py-5">
        <span>아기 이름, 아직 고민 중이라면</span>
        <span className="inline-flex items-center gap-1">이름 짓기 <ArrowRight className="w-4 h-4" /></span>
      </a>
    </>
  );
};

export default HomeExtras;
