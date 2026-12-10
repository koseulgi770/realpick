import { useState } from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import StepIndicator from '@/components/StepIndicator';
import OptionButton from '@/components/OptionButton';
import BenefitResults from '@/components/BenefitResults';
import content from '@/content/posts.json';
import { calculateBenefits, regions, type UserInput } from '@/lib/benefits-data';

const stepLabels = ['지역', '자녀', '태아', '고용', '소득', '주거', '특이사항'];

const Index = () => {
  const [step, setStep] = useState(0); // 0 = intro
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
    const info = content.posts.filter(p => p.category === 'info').slice(0, 4);
    const columns = content.posts.filter(p => p.category === 'column').slice(0, 3);
    return (
      <div className="min-h-screen">
        <header style={{ background: 'rgba(232,112,79,.12)' }}>
          <div className="max-w-3xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-2">
            <a href="/" className="font-bold text-lg text-foreground"><span className="text-primary">●</span> 더리얼픽 <span className="font-normal text-muted-foreground">육아정보</span></a>
            <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <a href="/" className="hover:text-primary">혜택 계산기</a>
              <a href="/info/" className="hover:text-primary">육아 정보</a>
              <a href="/column/" className="hover:text-primary">육아 칼럼</a>
              <a href="/column/naming-5-checks/" className="hover:text-primary">이름 짓기</a>
            </nav>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-6 space-y-10">
          <section className="text-center bg-card border rounded-[20px] p-6 md:p-9">
            <p className="text-sm text-primary">임신부터 첫돌까지</p>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-snug mt-1 mb-2">우리 아기 맞이,<br />챙길 것만 쉽게</h1>
            <p className="text-muted-foreground">혜택 계산부터 출생신고, 이름 짓기까지</p>
            <div className="max-w-[420px] mx-auto mt-6 bg-background rounded-2xl p-5">
              <h2 className="font-bold text-lg">임신·출산 혜택 계산기</h2>
              <p className="text-xs text-muted-foreground mb-3">7가지 질문 · 약 2분</p>
              <button
                onClick={() => setStep(1)}
                className="w-full bg-primary text-primary-foreground py-3 rounded-full font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2"
              >
                내 혜택 계산하기
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </section>

          <div className="flex flex-wrap gap-2 -mt-4">
            {[['출생신고','/info/'],['이름 짓기','/column/'],['신생아 준비','/info/'],['검진·접종','/info/'],['산후조리','/info/']].map(([t,u]) => (
              <a key={t} href={u} className="border border-primary/40 text-primary rounded-full px-4 py-1 text-sm hover:bg-primary/10">{t}</a>
            ))}
          </div>

          {info.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-lg font-bold">육아 정보</h2>
                <a href="/info/" className="text-sm text-muted-foreground hover:text-primary">더 보기</a>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {info.map(p => (
                  <a key={p.slug} href={p.url} className="bg-card border rounded-xl p-3 hover:border-primary transition-colors">
                    {p.image ? <img src={p.image} alt="" loading="lazy" className="w-full aspect-video object-cover rounded-lg mb-2" /> : <div className="h-16 rounded-lg bg-secondary mb-2" />}
                    <p className="text-sm font-medium leading-snug">{p.title}</p>
                  </a>
                ))}
              </div>
            </section>
          )}

          {columns.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-lg font-bold">육아 칼럼</h2>
                <a href="/column/" className="text-sm text-muted-foreground hover:text-primary">더 보기</a>
              </div>
              <div className="bg-card border rounded-xl divide-y">
                {columns.map(p => (
                  <a key={p.slug} href={p.url} className="flex gap-3 items-center p-3 hover:bg-secondary/50">
                    {p.image ? <img src={p.image} alt="" loading="lazy" className="w-20 h-14 object-cover rounded-lg shrink-0" /> : <div className="w-20 h-14 rounded-lg bg-secondary shrink-0" />}
                    <div>
                      <p className="font-medium">{p.title}</p>
                      <p className="text-sm text-muted-foreground">{p.summary}</p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {content.site.agilabUrl && (
            <a href={content.site.agilabUrl} rel="noopener" className="flex justify-between items-center rounded-2xl bg-primary text-primary-foreground font-semibold px-6 py-5">
              <span>아기 이름이 아직 고민이라면</span>
              <span className="inline-flex items-center gap-1">아기연구소 작명 <ArrowRight className="w-4 h-4" /></span>
            </a>
          )}
        </main>

        <footer className="border-t">
          <div className="max-w-3xl mx-auto px-4 py-5 text-sm text-muted-foreground flex gap-4">
            <a href="/about/">소개</a>
            <a href="/contact/">연락처</a>
            <a href="/privacy/">개인정보처리방침</a>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="max-w-lg mx-auto">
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
                  <p className="text-sm text-muted-foreground mb-4">중위소득 기준 (2026년 4인가구 기준 약 609만원)</p>
                  <div className="space-y-3">
                    {[
                      { value: 'under50' as const, label: '중위소득 50% 이하', desc: '기초생활수급·차상위' },
                      { value: 'under100' as const, label: '중위소득 100% 이하', desc: '약 609만원 이하' },
                      { value: 'under150' as const, label: '중위소득 150% 이하', desc: '약 914만원 이하' },
                      { value: 'over150' as const, label: '중위소득 150% 초과', desc: '약 914만원 초과' },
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
                      { value: 'youngParent', label: '청년 임산부 (만 34세 이하)', desc: '청년 특별 지원 대상' },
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
            region={input.region}
          />
        )}
      </div>
    </div>
  );
};

export default Index;
