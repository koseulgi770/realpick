import { useState } from 'react';

// 출처: 보건복지부 2027년 예산 확정 보도자료(2026.12.03), 정책브리핑(2026.12.04)
const BASE: Record<number, number> = { 1: 1000, 2: 1200, 3: 1500 };
const won = (man: number) => man.toLocaleString('ko-KR') + '만 원';

const Calc2027 = () => {
  const [month, setMonth] = useState(1);
  const [order, setOrder] = useState(1);
  const [twins, setTwins] = useState(false);
  const [pref, setPref] = useState(false);

  const welcome = BASE[order] + (pref ? 500 : 0);
  const monthly = pref ? 30 : 20;
  const early = month <= 6;
  const btn = (on: boolean) => `px-3 py-1.5 rounded-md border border-[#1E1E1E] text-sm ${on ? 'bg-[#F6E596] font-bold' : 'bg-white'}`;

  return (
    <section className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-md p-5 space-y-4">
      <div>
        <h2 className="text-lg font-extrabold">2027년에 태어날 아기라면? 새 지원금 미리 보기</h2>
        <p className="text-xs text-[#555] mt-1">2026년 12월 3일 보건복지부 발표 기준 예상 금액이에요. 세부 지침이 나오면 달라질 수 있어요.</p>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <p className="font-bold mb-1.5">출산 예정 월 (2027년)</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
              <button key={m} onClick={() => setMonth(m)} className={`${btn(month === m)} shrink-0 whitespace-nowrap snap-start`}>{m}월</button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-bold mb-1.5">몇째 아이인가요</p>
          <div className="flex gap-1.5">
            {[[1, '첫째'], [2, '둘째'], [3, '셋째 이상']].map(([v, t]) => (
              <button key={v} onClick={() => setOrder(v as number)} className={btn(order === v)}>{t}</button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <div>
            <p className="font-bold mb-1.5">쌍둥이인가요</p>
            <div className="flex gap-1.5">
              <button onClick={() => setTwins(false)} className={btn(!twins)}>아니요</button>
              <button onClick={() => setTwins(true)} className={btn(twins)}>네</button>
            </div>
          </div>
          <div>
            <p className="font-bold mb-1.5">우대지역에 사나요</p>
            <div className="flex gap-1.5">
              <button onClick={() => setPref(false)} className={btn(!pref)}>아니요·모름</button>
              <button onClick={() => setPref(true)} className={btn(pref)}>네</button>
            </div>
          </div>
        </div>
      </div>

      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-[#1E1E1E] text-left"><th className="py-2">항목</th><th>얼마</th><th>언제</th></tr>
        </thead>
        <tbody className="[&_td]:py-2 [&_td]:pr-2 [&_td]:align-top [&_tr]:border-b [&_tr]:border-[#ddd]">
          <tr><td className="font-bold">아이맞이지원금</td><td>{won(welcome)}</td><td>분기마다 4번 나눠 받을 예정이에요. 회차별 시기는 아직 발표되지 않았어요.</td></tr>
          <tr><td className="font-bold">아동기본수당</td><td>월 {won(monthly)}</td><td>13세 생일이 있는 달의 전달까지 매달 받아요. 절반은 현금, 절반은 지역사랑상품권 등으로 받아요.</td></tr>
          <tr><td className="font-bold">집에서 키울 때 (0~1세)</td><td>월 30만 원 추가</td><td>어린이집 등을 이용하지 않으면 현금으로 더 받아요.</td></tr>
        </tbody>
      </table>

      <div className="text-sm bg-white border border-[#1E1E1E] rounded-md p-3 space-y-1.5">
        {early ? (
          <p><b>{month}월 출생이면</b> 새 제도가 시작되는 2027년 7월 전이라, 태어난 달부터 지금의 아동수당·부모급여·첫만남이용권을 먼저 받아요. 7월 이후 새 금액에서 이미 받은 금액을 뺀 차액을 한 번에 받아요. 차액을 주는 정확한 달은 아직 발표되지 않았어요.</p>
        ) : (
          <p><b>{month}월 출생이면</b> 2027년 7월부터 시작하는 새 제도로 받아요.</p>
        )}
        {twins && <p><b>쌍둥이는</b> 발표 자료에 따로 나온 계산 방식이 없어요. 위 금액은 아기 한 명 기준이니, 지침이 나오면 다시 확인해 주세요.</p>}
        {pref && <p><b>우대지역</b>이 어디인지는 발표 자료에 아직 나오지 않았어요.</p>}
      </div>

      <p className="text-xs text-[#555]">
        출처: <a className="underline" href="https://www.mohw.go.kr/board.es?mid=a10503000000&bid=0027&list_no=1492776&act=view" target="_blank" rel="noopener noreferrer">보건복지부 2027년 예산 확정 보도자료</a>,{' '}
        <a className="underline" href="https://www.korea.kr/news/policyNewsView.do?newsId=148977274" target="_blank" rel="noopener noreferrer">정책브리핑</a> · 확인일 2026년 12월 22일
      </p>
    </section>
  );
};

export default Calc2027;
