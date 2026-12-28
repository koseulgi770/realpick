import { useState } from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import StepIndicator from '@/components/StepIndicator';
import OptionButton from '@/components/OptionButton';
import BenefitResults from '@/components/BenefitResults';
import HomeExtras from '@/components/HomeExtras';
import HomeTools from '@/components/HomeTools';
import Calc2027 from '@/components/Calc2027';
import content from '@/content/posts.json';
import { calculateBenefits, regions, type UserInput } from '@/lib/benefits-data';

const stepLabels = ['지역', '자녀', '태아', '고용', '소득', '주거', '특이사항'];

const Index = () => {
  const [step, setStep] = useState(() => (typeof location !== 'undefined' && new URLSearchParams(location.search).get('start') === '1' ? 1 : 0)); // 0 = intro
  const [showResults, setShowResults] = useState(false);
  const [input, setInput] = useState<UserInput>({
    region: '',
    childOrder: 1,
    fetalCount: 1,
    employmentType: 'employed',
    incomeLevel: 'under150',
    housingType: 'homeless',
    specialConditions: [],
  });

  const updateInput = <K extends keyof UserInput>(key: K, value: UserInput[K]) => {
    setInput(prev => ({ ...prev, [key]: value }));
  };

  const toggleSpecial = (cond: string) => {
    setInput(prev => ({
      ...prev,
      specialConditions: prev.specialConditions.includes(cond)
        ? prev.specialConditions.filter(c => c !== cond)
        : [...prev.specialConditions, cond],
    }));
  };

  const canProceed = () => {
    if (step === 1) return input.region !== '';
    return true;
  };

  const handleNext = () => {
    if (step === 7) {
      setShowResults(true);
    } else {
      setStep(s => s + 1);
    }
  };

  const handleBack = () => {
    if (showResults) {
      setShowResults(false);
    } else {
      setStep(s => Math.max(0, s - 1));
    }
  };

  const handleReset = () => {
    setStep(0);
    setShowResults(false);
    setInput({
      region: '',
      childOrder: 1,
      fetalCount: 1,
      employmentType: 'employed',
      incomeLevel: 'under150',
      housingType: 'homeless',
      specialConditions: [],
    });
  };

  const results = showResults ? calculateBenefits(input) : null;

  // Intro: calculator start + info/column sections
  if (step === 0 && !showResults) {
    const info = content.posts.filter(p => p.category === 'info').slice(0, 3);
    const columns = content.posts.filter(p => p.category === 'column').slice(0, 3);
    return (
      <div className="min-h-screen bg-[#F3EFE7]">
        <header className="border-b border-[#1E1E1E] bg-[#F3EFE7]">
          <div className="max-w-6xl mx-auto px-5 pt-4 md:py-4 flex flex-wrap items-center justify-between gap-y-0 gap-x-7">
            <a href="/" className="font-black text-[28px] md:text-[26px] text-[#1E1E1E]">더리얼픽<span className="font-normal text-xs ml-1.5">육아정보</span></a>
            <nav className="order-3 md:order-2 w-[calc(100%+40px)] md:w-auto -mx-5 md:mx-0 mt-3 md:mt-0 px-5 md:px-0 py-3 md:py-0 border-t md:border-t-0 border-[#1E1E1E] flex overflow-x-auto whitespace-nowrap text-[15px] [scrollbar-width:none]">
              {[['/','정부 지원금'],['/info/','육아 가이드'],['/item/','월령별 놀이·템'],['/naming/','아기 작명']].map(([h,t],k) => (
                <a key={h} href={h} className={k === 0 ? 'font-extrabold underline underline-offset-[6px] decoration-2' : ''}>{k > 0 && <span className="mx-2.5 font-bold no-underline">·</span>}{t}</a>
              ))}
            </nav>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-6 space-y-8">
          <HomeTools onStart={() => setStep(1)} namingUrl={'/naming/'} mapUrl={undefined} />
          <Calc2027 />
          <h1 className="sr-only">우리 아기 맞이, 챙길 것만 쉽게 - 임신·출산 혜택 계산기</h1>

          <div className="flex flex-wrap gap-2">
            {[['출생신고','/info/birth-registration/'],['이름 짓기','/column/naming-5-checks/'],['신생아 준비','/info/newborn-first-month/'],['검진·접종','/info/'],['산후조리','/column/postpartum-center/']].map(([t,u]) => (
              <a key={t} href={u} className="border border-[#1E1E1E] bg-[#FAF8F3] rounded-md px-4 py-1 text-sm hover:bg-[#F6E596]">{t}</a>
            ))}
          </div>

          {info.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-lg font-extrabold">육아 가이드</h2>
                <a href="/info/" className="text-sm">더 보기 →</a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3.5">
                {info.map(p => (
                  <a key={p.slug} href={p.url} className="grid grid-cols-[108px_1fr] md:grid-cols-[132px_1fr] min-h-[112px] bg-[#FAF8F3] hover:bg-[#F6E596] border border-[#1E1E1E] rounded-md overflow-hidden">
                    <span className="border-r border-[#1E1E1E] bg-[#EFECE6]">{p.image && <img src={p.image} alt={p.title} loading="lazy" className="w-full h-full object-cover" />}</span>
                    <span className="flex flex-col justify-center min-w-0 px-3.5 py-3 md:px-4 md:py-3.5">
                      <span className="text-xs font-bold text-[#00704A] mb-1">육아 가이드 · {Math.max(2, Math.round(((p as { body?: string }).body || '').length / 500))}분 읽기</span>
                      <b className="text-[15px] md:text-base font-extrabold leading-snug [word-break:keep-all] line-clamp-2">{p.title}</b>
                      <span className="mt-1 text-[13px] text-[#555] truncate">{p.summary}</span>
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {columns.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-lg font-bold">해외·전문가 이야기</h2>
                <a href="/info/" className="text-sm">더 보기 →</a>
              </div>
              <div className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg divide-y divide-[#1E1E1E]">
                {columns.map(p => (
                  <a key={p.slug} href={p.url} className="flex gap-3 items-center p-3 hover:bg-[#F6E596]">
                    {p.image ? <img src={p.image} alt="" loading="lazy" className="w-20 h-14 object-cover rounded-md border border-[#1E1E1E] shrink-0" /> : <div className="w-20 h-14 rounded-lg bg-secondary shrink-0" />}
                    <div>
                      <p className="font-medium">{p.title}</p>
                      <p className="text-sm text-[#555555]">{p.summary}</p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          <HomeExtras namingUrl={'/naming/'} />
        </main>

        <footer className="border-t border-[#1E1E1E]">
          <div className="max-w-6xl mx-auto px-4 pt-5 pb-2 text-sm flex gap-4 justify-center">
            <a href="/about/">소개</a>
            <a href="/contact/">연락처</a>
            <a href="/privacy/">개인정보처리방침</a>
            <a href="/terms/">이용약관·면책</a>
          </div>
          <p className="text-center text-sm">상호: 리얼픽 | 사업자번호 492-19-02586 | 문의: iksgi@naver.com</p>
          <p className="pb-6 text-center text-sm">더리얼픽 © therealpick.com</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="max-w-lg mx-auto">
        <a href="/" className="inline-block mb-4 text-sm font-bold">← 메인으로</a>
        {!showResults && (
          <>
            <StepIndicator currentStep={step} totalSteps={7} labels={stepLabels} />

            <div className="min-h-[300px] animate-in fade-in duration-300">
              {/* Step 1: Region */}
              {step === 1 && (
                <div>
                  <h2 className="section-title">거주 지역을 선택해주세요</h2>
                  <p className="text-sm text-muted-foreground mb-4">지자체별 혜택 계산에 필요합니다</p>
                  <div className="grid grid-cols-3 gap-2">
                    {regions.map(r => (
                      <OptionButton
                        key={r}
                        label={r}
                        selected={input.region === r}
                        onClick={() => updateInput('region', r)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Child Order */}
              {step === 2 && (
                <div>
                  <h2 className="section-title">몇째 자녀인가요?</h2>
                  <div className="space-y-3">
                    {[
                      { value: 1, label: '첫째', desc: '첫 번째 자녀' },
                      { value: 2, label: '둘째', desc: '두 번째 자녀' },
                      { value: 3, label: '셋째 이상', desc: '세 번째 이상 자녀' },
                    ].map(opt => (
                      <OptionButton
                        key={opt.value}
                        label={opt.label}
                        description={opt.desc}
                        selected={input.childOrder === opt.value}
                        onClick={() => updateInput('childOrder', opt.value)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Fetal Count */}
              {step === 3 && (
                <div>
                  <h2 className="section-title">태아 수를 선택해주세요</h2>
                  <div className="space-y-3">
                    {[
                      { value: 1, label: '단태아', desc: '한 명' },
                      { value: 2, label: '쌍둥이', desc: '두 명' },
                      { value: 3, label: '세쌍둥이 이상', desc: '세 명 이상' },
                    ].map(opt => (
                      <OptionButton
                        key={opt.value}
                        label={opt.label}
                        description={opt.desc}
                        selected={input.fetalCount === opt.value}
                        onClick={() => updateInput('fetalCount', opt.value)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Employment */}
              {step === 4 && (
                <div>
                  <h2 className="section-title">고용 형태를 선택해주세요</h2>
                  <div className="space-y-3">
                    {[
                      { value: 'employed' as const, label: '직장인', desc: '4대 보험 가입 근로자' },
                      { value: 'selfEmployed' as const, label: '프리랜서/자영업자', desc: '개인사업자 또는 프리랜서' },
                      { value: 'jobSeeking' as const, label: '구직 중', desc: '현재 구직 중이거나 경력 단절' },
                    ].map(opt => (
                      <OptionButton
                        key={opt.value}
                        label={opt.label}
                        description={opt.desc}
                        selected={input.employmentType === opt.value}
                        onClick={() => updateInput('employmentType', opt.value)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Step 5: Income */}
              {step === 5 && (
                <div>
                  <h2 className="section-title">가구 소득 수준을 선택해주세요</h2>
                  <p className="text-sm text-muted-foreground mb-4">중위소득 기준 (2026년 4인가구 기준 월 약 649만원)</p>
                  <div className="space-y-3">
                    {[
                      { value: 'under50' as const, label: '중위소득 50% 이하', desc: '기초생활수급·차상위' },
                      { value: 'under100' as const, label: '중위소득 100% 이하', desc: '4인 가구 월 약 649만원 이하' },
                      { value: 'under150' as const, label: '중위소득 150% 이하', desc: '4인 가구 월 약 974만원 이하' },
                      { value: 'over150' as const, label: '중위소득 150% 초과', desc: '4인 가구 월 약 974만원 초과' },
                    ].map(opt => (
                      <OptionButton
                        key={opt.value}
                        label={opt.label}
                        description={opt.desc}
                        selected={input.incomeLevel === opt.value}
                        onClick={() => updateInput('incomeLevel', opt.value)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Step 6: Housing */}
              {step === 6 && (
                <div>
                  <h2 className="section-title">주거 형태를 선택해주세요</h2>
                  <div className="space-y-3">
                    {[
                      { value: 'homeless' as const, label: '무주택', desc: '현재 주택을 소유하지 않음' },
                      { value: 'recentPurchase' as const, label: '최근 주택 구입', desc: '최근 주택을 구입했거나 구입 예정' },
                      { value: 'homeOwner' as const, label: '주택 소유', desc: '이미 주택을 보유 중' },
                    ].map(opt => (
                      <OptionButton
                        key={opt.value}
                        label={opt.label}
                        description={opt.desc}
                        selected={input.housingType === opt.value}
                        onClick={() => updateInput('housingType', opt.value)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Step 7: Special Conditions */}
              {step === 7 && (
                <div>
                  <h2 className="section-title">해당하는 항목을 선택해주세요</h2>
                  <p className="text-sm text-muted-foreground mb-4">복수 선택 가능 · 해당 없으면 바로 결과 보기</p>
                  <div className="space-y-3">
                    {[
                      { value: 'highRisk', label: '고위험 임산부', desc: '임신 합병증 등 고위험 진단' },
                      { value: 'teenMother', label: '청소년산모 (만 19세 이하)', desc: '임신 확인일 기준' },
                    ].map(opt => (
                      <OptionButton
                        key={opt.value}
                        label={opt.label}
                        description={opt.desc}
                        selected={input.specialConditions.includes(opt.value)}
                        onClick={() => toggleSpecial(opt.value)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors px-4 py-3"
              >
                <ArrowLeft className="w-4 h-4" />
                이전
              </button>
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-40 flex items-center gap-2"
              >
                {step === 7 ? '결과 보기' : '다음'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}

        {showResults && results && (
          <BenefitResults
            benefits={results.benefits}
            totalEstimate={results.totalEstimate}
            onReset={handleReset}
          />
        )}
      </div>
      <footer className="border-t border-[#1E1E1E] mt-10 pt-5 text-center text-sm">
        <div className="flex gap-4 justify-center"><a href="/">홈으로</a><a href="/about/">소개</a><a href="/contact/">연락처</a><a href="/privacy/">개인정보처리방침</a><a href="/terms/">이용약관·면책</a></div>
        <p className="mt-2">상호: 리얼픽 | 사업자번호 492-19-02586 | 문의: iksgi@naver.com</p>
        <p className="pb-2">더리얼픽 © therealpick.com</p>
      </footer>
    </div>
  );
};

export default Index;
