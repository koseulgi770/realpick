import { useParams } from 'react-router-dom';
import { DueDate, BabyAge } from '@/components/HomeTools';
import HomeExtras from '@/components/HomeExtras';
import NameCheck from '@/components/NameCheck';
import GenderHub from '@/components/GenderHub';
import tools from '@/content/tools.json';
import content from '@/content/posts.json';

type Info = { title: string; desc: string; intro: string; faq: string[][]; related: string[]; guideTitle?: string; guide?: string[]; note?: string };

const Rich = ({ t }: { t: string }) => (
  <>{t.split(/(\*\*[^*]+\*\*|==[^=]+==)/).map((x, k) =>
    x.startsWith('**') ? <span key={k} className="rp-kwd">{x.slice(2, -2)}</span>
      : x.startsWith('==') ? <span key={k} className="rp-hl">{x.slice(2, -2)}</span> : x)}</>
);

const Benefit = () => (
  <section className="bg-[#00704A] border border-[#1E1E1E] rounded-lg p-6 text-white">
    <h3 className="text-xl font-bold">7가지 질문, 약 2분</h3>
    <p className="mt-1">지역 · 자녀 · 태아 · 고용 · 소득 · 주거 · 특이사항</p>
    <a href="/?start=1" className="inline-block mt-4 bg-[#F6E596] text-[#1E1E1E] border border-[#1E1E1E] rounded-md px-5 py-3 font-bold">내 혜택 계산 시작하기 →</a>
  </section>
);
const Month = () => <HomeExtras namingUrl="/naming/" />;

const NEXT = [['/tools/due-date/', '출산 예정일 계산기', '임신 주수·분만 예정일 바로 확인'], ['/?start=1', '2027 출산·육아 혜택 계산기', '우리 집 지원금 미리 계산'], ['/info/newborn-first-month/', '신생아 첫 달 준비물 정리', '조리원 퇴소 전 필수 체크']];
const Explore = () => (
  <section className="pt-4">
    <p className="text-[13px] font-extrabold text-[#555]">이어서 확인해 보세요</p>
    <div className="mt-2 border-t border-[#1E1E1E]">
      {NEXT.map(([h, t, d]) => <a key={h} href={h} className="flex items-center justify-between gap-3 py-4 border-b border-[#1E1E1E] bg-transparent"><span><b className="block text-[16px]">{t}</b><span className="block text-[13px] text-[#555] mt-0.5">{d}</span></span><span className="text-lg font-bold">→</span></a>)}
    </div>
  </section>
);

const NAV = [['/', '혜택 계산기'], ['/info/', '육아 정보'], ['/column/', '육아 칼럼'], ['/item/', '육아템'], ['/naming/', '이름 짓기']];

const ToolPage = () => {
  const { id = '' } = useParams();
  const all = tools as Record<string, Info>;
  const info = all[id] || all['baby-age'];
  const Tool = id === 'due-date' ? DueDate : id === 'gender' ? GenderHub : id === 'benefit' ? Benefit : id === 'naming' ? NameCheck : id === 'month' ? Month : BabyAge;
  const related = info.related.map(s => content.posts.find(p => p.slug === s)).filter(Boolean) as typeof content.posts;
  return (
    <div className="min-h-screen bg-[#F3EFE7] text-[#1E1E1E] [word-break:keep-all]">
      <header className="border-b border-[#1E1E1E]">
        <div className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-y-3 gap-x-7">
          <a href="/" className="font-black text-[26px]">더리얼픽<span className="font-normal text-xs ml-1.5">육아정보</span></a>
          <nav className="flex overflow-x-auto whitespace-nowrap text-[15px] [scrollbar-width:none]">
            {NAV.map(([h, t], k) => <a key={h} href={h}>{k > 0 && <span className="mx-2.5 font-bold">·</span>}{t}</a>)}
          </nav>
        </div>
      </header>
      <main className={`${id === 'month' ? 'max-w-4xl' : id === 'gender' ? 'max-w-3xl' : 'max-w-xl'} mx-auto px-4 py-6 space-y-6`}>
        <a href="/" className="inline-block text-sm font-bold">← 더리얼픽</a>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{info.title}</h1>
          <p className="mt-2 text-[15px] text-[#333]">{info.desc}</p>
        </div>
        <Tool />
        {id === 'gender' ? <Explore /> : <>
        <section className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg p-5">
          <h2 className="font-bold text-lg mb-2">이렇게 계산해요</h2>
          <p className="text-[15px] leading-7">{info.intro}</p>
        </section>
        {info.guide && (
          <section className="bg-[#FAF8F3] border-[1.5px] border-[#1E1E1E] rounded-lg p-5 text-[15px] leading-7 text-[#333]">
            <h2 className="font-bold text-lg text-[#1E1E1E] mb-2">{info.guideTitle}</h2>
            {info.guide.map((g, k) => <p key={k} className={k ? 'mt-3' : ''}><Rich t={g} /></p>)}
            {info.note && <p className="mt-4 text-xs text-[#666]">{info.note}</p>}
          </section>
        )}
        <section className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg divide-y divide-[#1E1E1E]">
          <h2 className="font-bold text-lg p-5 pb-3">자주 묻는 질문</h2>
          {info.faq.map(([q, a]) => (
            <details key={q} className="px-5 py-4"><summary className="font-bold cursor-pointer">{q}</summary><p className="mt-2 text-[15px] leading-7">{a}</p></details>
          ))}
        </section>
        {related.length > 0 && (
          <section>
            <div className="flex justify-between items-center mb-3"><h2 className="font-bold text-lg">같이 보면 좋은 글</h2><a href="/info/" className="text-sm">더 보기 →</a></div>
            <div className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg divide-y divide-[#1E1E1E]">
              {related.map(p => <a key={p.slug} href={p.url} className="block px-5 py-4"><b>{p.title}</b><div className="text-sm text-[#555] mt-1">{p.summary}</div></a>)}
            </div>
          </section>
        )}
        <a href="/" className="block text-center rounded-md border border-[#1E1E1E] bg-[#FAF8F3] py-3 font-bold">다른 도구 보기</a>
        </>}
      </main>
      <footer className="border-t border-[#1E1E1E] mt-8 py-6 text-center text-sm">
        <a href="/about/">소개</a> · <a href="/contact/">연락처</a> · <a href="/privacy/">개인정보처리방침</a> · <a href="/terms/">이용약관·면책</a>
        <p className="mt-2">상호: 리얼픽 | 사업자번호 492-19-02586 | 문의: iksgi@naver.com</p>
        <p>더리얼픽 © therealpick.com</p>
      </footer>
    </div>
  );
};
export default ToolPage;
