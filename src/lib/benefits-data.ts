// 2026년 대한민국 임신·출산·육아 혜택 데이터 및 계산 로직

export interface UserInput {
  region: string;
  childOrder: number; // 1=첫째, 2=둘째, 3=셋째+
  fetalCount: number; // 1=단태, 2+=다태
  employmentType: 'employed' | 'selfEmployed' | 'jobSeeking';
  incomeLevel: 'under50' | 'under100' | 'under150' | 'over150';
  housingType: 'homeless' | 'recentPurchase' | 'homeOwner';
  specialConditions: string[];
}

export interface Benefit {
  category: string;
  name: string;
  amount: string;
  amountValue: number; // 원 단위 (대략적 환산)
  timing: string;
  description: string;
  howToApply: string;
}

// 시·도에서 주는 지원금. 공식 안내에서 금액을 확인한 곳만 넣어요. (서울·대구·세종 확인일 2026-12-20, 부산 2026-12-16)
// 나머지 지역은 금액을 적지 않고 주민센터 확인으로 안내해요.
const regionalBonuses: Record<string, { name: string; amounts: number[]; perChild?: boolean; byOrder?: boolean; notes: string }> = {
  '서울': { name: '서울형 산후조리경비', amounts: [1000000, 1200000, 1500000], byOrder: true, notes: '첫째 100만원, 둘째 120만원, 셋째 이상 150만원. 쌍둥이는 아기마다 출생 순서로 더해요. 서울에 3개월 이상 살아야 하고 출산 후 180일 안에 신청해요' },
  '부산': { name: '부산시 둘째 이상 출산 지원금', amounts: [0, 1000000, 1000000], perChild: true, notes: '2026년 둘째 이상 출생아에게 100만원' },
  '대구': { name: '대구시 출생축하금', amounts: [0, 1000000, 2000000], notes: '둘째 100만원, 셋째 이상 200만원. 쌍둥이 금액은 주민센터에 확인해 주세요' },
  '세종': { name: '세종시 출생축하금', amounts: [1200000, 1200000, 1200000], perChild: true, notes: '출생아 한 명에 120만원(지역화폐 여민전). 출생신고 후 6개월 안에 신청해요' },
};

function formatWon(value: number): string {
  if (value >= 10000) {
    const man = Math.floor(value / 10000);
    const remainder = value % 10000;
    if (remainder === 0) return `${man}만원`;
    return `${man}만 ${remainder.toLocaleString()}원`;
  }
  return `${value.toLocaleString()}원`;
}

function formatWonRaw(value: number): string {
  if (value >= 100000000) {
    const eok = (value / 100000000).toFixed(1).replace('.0', '');
    return `약 ${eok}억원`;
  }
  if (value >= 10000000) {
    const man = Math.floor(value / 10000);
    return `약 ${man.toLocaleString()}만원`;
  }
  if (value >= 10000) {
    const man = Math.floor(value / 10000);
    return `약 ${man}만원`;
  }
  return `${value.toLocaleString()}원`;
}

export function calculateBenefits(input: UserInput): { benefits: Benefit[]; totalEstimate: string; totalValue: number } {
  const benefits: Benefit[] = [];
  const orderIdx = Math.min(input.childOrder, 3) - 1;
  const babies = input.fetalCount;
  const isCapitalArea = ['서울', '경기', '인천'].includes(input.region);

  // 1. 첫만남이용권: 첫째 200만원, 둘째 이상 300만원. 쌍둥이는 아기마다 출생 순서로 계산해요.
  const firstMeetVal = Array.from({ length: babies }, (_, i) => (input.childOrder + i === 1 ? 2000000 : 3000000)).reduce((a, b) => a + b, 0);
  benefits.push({
    category: '현금성 지원',
    name: '첫만남이용권',
    amount: formatWon(firstMeetVal),
    amountValue: firstMeetVal,
    timing: '출생신고 후, 출생일부터 2년 안에 사용',
    description: '첫째 200만원, 둘째 이상 300만원을 국민행복카드 바우처로 지급',
    howToApply: '주민센터, 복지로, 정부24',
  });

  // 2. 부모급여: 0~11개월 월 100만원, 12~23개월 월 50만원 (아기 한 명 기준)
  const parentPayTotal = 18000000 * babies;
  benefits.push({
    category: '현금성 지원',
    name: '부모급여',
    amount: `2년 동안 최대 ${formatWon(parentPayTotal)}`,
    amountValue: parentPayTotal,
    timing: '출생 후 0~23개월 매월',
    description: '아기 한 명당 0~11개월 월 100만원, 12~23개월 월 50만원. 어린이집에 다니면 보육료를 뺀 금액만 받아요',
    howToApply: '복지로 또는 주민센터에서 신청',
  });

  // 3. 아동수당: 2026년 기준 9세 미만. 비수도권은 월 10만 5천원부터.
  const childAllowMonthly = isCapitalArea ? 100000 : 105000;
  const childAllowTotal = childAllowMonthly * 12 * 9 * babies;
  benefits.push({
    category: '현금성 지원',
    name: '아동수당',
    amount: isCapitalArea ? '월 10만원' : '월 10만 5천원부터',
    amountValue: childAllowTotal,
    timing: '출생 후 매월',
    description: `2026년 기준 9세 미만 아동에게 지급. 인구감소지역은 월 11만~12만원이에요. 총액은 9세 미만까지 받는 것으로 계산했어요`,
    howToApply: '복지로 또는 주민센터에서 신청',
  });

  // 4. 임신·출산 진료비 바우처: 태아 한 명당 100만원
  const pregVoucherVal = 1000000 * babies;
  benefits.push({
    category: '의료비 지원',
    name: '임신·출산 진료비 바우처 (국민행복카드)',
    amount: formatWon(pregVoucherVal),
    amountValue: pregVoucherVal,
    timing: '임신 확인 후',
    description: '태아 한 명당 100만원. 분만취약지에 살면 20만원을 더 받을 수 있어요',
    howToApply: '국민건강보험공단 또는 카드사에서 신청',
  });

  // 5. 제왕절개 (급여 입원 진료비만)
  benefits.push({
    category: '의료비 지원',
    name: '제왕절개 입원 진료비 본인부담 면제',
    amount: '건강보험 적용 진료비 면제',
    amountValue: 0,
    timing: '출산 시',
    description: '건강보험이 적용되는 입원 진료비의 본인부담이 없어요. 1인실 같은 비급여와 식대는 따로 내요',
    howToApply: '건강보험 자동 적용',
  });

  // 6. 고위험 임산부 의료비 지원
  if (input.specialConditions.includes('highRisk')) {
    benefits.push({
      category: '의료비 지원',
      name: '고위험 임산부 의료비 지원',
      amount: '최대 300만원',
      amountValue: 3000000,
      timing: '입원 치료 후',
      description: '정해진 19가지 질환으로 입원 치료를 받으면 비급여 등 본인이 낸 금액의 90%를 300만원까지 지원. 소득 기준은 없어요',
      howToApply: '주소지 보건소에서 신청',
    });
  }

  // 7. 청소년산모
  if (input.specialConditions.includes('teenMother')) {
    benefits.push({
      category: '의료비 지원',
      name: '청소년산모 의료비 지원',
      amount: '120만원',
      amountValue: 1200000,
      timing: '임신 확인 후',
      description: '임신 확인일에 만 19세 이하인 산모의 임신·출산 의료비 지원',
      howToApply: '사회서비스 전자바우처에서 신청',
    });
  }

  // 8. 육아휴직 급여, 임신기 근로시간 단축, 출산전후휴가 급여 (직장인)
  if (input.employmentType === 'employed') {
    benefits.push({
      category: '근로 지원',
      name: '육아휴직 급여',
      amount: '월 최대 160만~250만원',
      amountValue: 2500000 * 3 + 2000000 * 3 + 1600000 * 6,
      timing: '육아휴직 기간 중',
      description: '1~3개월 통상임금 100%(월 최대 250만원), 4~6개월 100%(월 최대 200만원), 7개월부터 80%(월 최대 160만원). 총액은 12개월을 최대로 받는 경우예요',
      howToApply: '고용보험 홈페이지(ei.go.kr)에서 신청',
    });
    benefits.push({
      category: '근로 지원',
      name: '임신기 근로시간 단축',
      amount: '임금 삭감 없음',
      amountValue: 0,
      timing: '임신 12주 이내, 32주 이후',
      description: '하루 2시간 단축. 고위험 임신부는 임신 기간 내내 쓸 수 있어요',
      howToApply: '회사에 신청 (근로기준법 보장)',
    });
    const leavePay = babies >= 2 ? 8800000 : 6600000;
    benefits.push({
      category: '근로 지원',
      name: '출산전후휴가 급여',
      amount: `최대 ${formatWon(leavePay)}`,
      amountValue: leavePay,
      timing: '출산 전후',
      description: '휴가 90일(쌍둥이 이상 120일), 2026년 월 최대 220만원. 회사 규모에 따라 일부는 회사가 지급해요',
      howToApply: '고용보험 홈페이지에서 신청',
    });
  }

  // 9. 전기요금 할인: 30%, 월 최대 16,000원, 출생일부터 3년
  benefits.push({
    category: '생활/주거 지원',
    name: '출산가구 전기요금 할인',
    amount: '30%, 월 최대 1만 6천원',
    amountValue: 16000 * 36,
    timing: '신청한 달부터, 출생일부터 3년 미만',
    description: '3세 미만 아기가 있는 가구의 전기요금 할인. 총액은 3년 동안 최대로 받는 경우예요',
    howToApply: '한국전력 고객센터 또는 온라인에서 신청',
  });

  // 10. KTX 임산부 할인
  benefits.push({
    category: '생활/주거 지원',
    name: '임산부 열차 할인',
    amount: '일반실 40% 할인',
    amountValue: 0,
    timing: '출산예정일부터 1년까지',
    description: 'KTX와 일반열차에서 임산부와 함께 타는 1명까지 할인. 코레일에 미리 등록해야 해요',
    howToApply: '정부24 맘편한 임신 또는 코레일',
  });

  // 11. 출산가구 취득세 감면: 집을 산 경우만 총액에 넣어요.
  if (input.housingType !== 'homeOwner') {
    benefits.push({
      category: '생활/주거 지원',
      name: '출산가구 주택 취득세 감면',
      amount: '최대 500만원 감면',
      amountValue: input.housingType === 'recentPurchase' ? 5000000 : 0,
      timing: '출산 전 1년 ~ 출산 후 5년 안에 산 집',
      description: '12억원 이하 주택을 사서 1가구 1주택이 되는 경우. 3년 안에 팔거나 세를 주면 다시 낼 수 있어요. 집을 살 때만 해당하는 혜택이에요',
      howToApply: '주택 소재지 시·군·구청에서 신청',
    });
  }

  // 12. 서울시 임산부 교통비
  if (input.region === '서울') {
    const transport = [700000, 800000, 1000000][orderIdx];
    benefits.push({
      category: '지자체 특화',
      name: '서울시 임산부 교통비',
      amount: formatWon(transport),
      amountValue: transport,
      timing: '임신 3개월 ~ 출산 후 6개월에 신청',
      description: '첫째 70만원, 둘째 80만원, 셋째 이상 100만원. 서울에 3개월 이상 살아야 해요',
      howToApply: '서울시 임산부 교통비 지원 누리집에서 신청',
    });
  }

  // 13. 지역 지원금
  const bonus = regionalBonuses[input.region];
  const bonusVal = !bonus
    ? 0
    : bonus.byOrder
      ? Array.from({ length: babies }, (_, i) => bonus.amounts[Math.min(orderIdx + i, 2)]).reduce((a, b) => a + b, 0)
      : bonus.amounts[orderIdx] * (bonus.perChild ? babies : 1);
  if (bonus && bonusVal > 0) {
    benefits.push({
      category: '지자체 특화',
      name: bonus.name,
      amount: formatWon(bonusVal),
      amountValue: bonusVal,
      timing: '출생신고 후',
      description: `${bonus.notes}. 거주 기간 같은 조건이 있고, 구·군 지원이 따로 있을 수 있어요`,
      howToApply: '주민센터 또는 시 누리집에서 확인',
    });
  } else {
    benefits.push({
      category: '지자체 특화',
      name: `${input.region} 지역 출산 지원금`,
      amount: '지역마다 달라요',
      amountValue: 0,
      timing: '출생신고 때 함께 확인',
      description: '시·군·구마다 금액과 거주 조건이 달라 총액에는 넣지 않았어요. 사는 곳의 기준을 확인해 주세요',
      howToApply: '주소지 주민센터 또는 보건소에 문의',
    });
  }

  // 14. 저소득층 기저귀: 기초·차상위, 또는 중위소득 100% 이하 다자녀·장애인 가구
  if (input.incomeLevel === 'under50' || (input.incomeLevel === 'under100' && (input.childOrder >= 2 || babies >= 2))) {
    const diaper = 90000 * 24 * babies;
    benefits.push({
      category: '현금성 지원',
      name: '저소득층 기저귀 지원',
      amount: '월 9만원',
      amountValue: diaper,
      timing: '출생 후 24개월까지',
      description: '기초생활수급·차상위·한부모 가구, 또는 중위소득 100% 이하 다자녀·장애인 가구. 출생 후 60일 안에 신청해야 24개월을 모두 받아요. 조제분유(월 11만원)는 산모 질병 등 정해진 경우에만 지원해요',
      howToApply: '보건소, 주민센터 또는 복지로에서 신청',
    });
  }

  // 15. 산모·신생아 건강관리 (산후도우미)
  benefits.push({
    category: '의료비 지원',
    name: '산모·신생아 건강관리 지원 (산후도우미)',
    amount: '소득·기간에 따라 달라요',
    amountValue: 0,
    timing: '예정일 40일 전 ~ 출산 후 60일에 신청',
    description: input.incomeLevel === 'over150'
      ? '기본 대상은 중위소득 150% 이하예요. 초과 가구는 지역에 따라 예외로 지원하기도 하니 보건소에 확인해 주세요'
      : '중위소득 150% 이하 출산가정에 건강관리사를 보내고 비용 일부를 지원해요',
    howToApply: '주소지 보건소 또는 복지로에서 신청',
  });

  // 16. 자녀장려금
  if (input.incomeLevel === 'under50' || input.incomeLevel === 'under100') {
    benefits.push({
      category: '현금성 지원',
      name: '자녀장려금',
      amount: '자녀 1인당 최대 100만원',
      amountValue: 1000000 * babies,
      timing: '매년 5월 신청',
      description: '부부 합산 소득 7,000만원 미만, 재산 2억 4천만원 미만 가구. 총액에는 이번 아기의 1년 치만 넣었어요',
      howToApply: '국세청 홈택스(hometax.go.kr)에서 신청',
    });
  }

  const totalValue = benefits.reduce((sum, b) => sum + b.amountValue, 0);
  const totalEstimate = formatWonRaw(totalValue);

  return { benefits, totalEstimate, totalValue };
}

export const regions = [
  '서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종',
  '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주',
];

export const actionSteps = [
  { step: 1, action: '임신 확인 후 보건소 방문 → 임산부 등록 + 국민행복카드 신청' },
  { step: 2, action: '정부24에서 "맘편한 임신 원스톱 서비스" 신청 (각종 바우처 통합)' },
  { step: 3, action: '출생신고 때 주민센터나 복지로에서 부모급여·아동수당 함께 신청' },
  { step: 4, action: '첫만남이용권과 사는 지역의 출산 지원금도 같이 신청' },
  { step: 5, action: '직장인은 고용보험에서 육아휴직급여 신청' },
  { step: 6, action: '한국전력에 영아 가구 전기요금 감면 신청' },
];

export const officialLinks = [
  { name: '맘편한 임신 원스톱 서비스 (정부24)', url: 'https://www.gov.kr' },
  { name: '복지로 (복지서비스 신청)', url: 'https://www.bokjiro.go.kr' },
  { name: '국민건강보험공단 (바우처 신청)', url: 'https://www.nhis.or.kr' },
  { name: '고용보험 (육아휴직 급여)', url: 'https://www.ei.go.kr' },
];
