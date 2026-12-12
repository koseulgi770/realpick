import { useState } from 'react';

const I = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
const V = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
const F = ['','k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
const SUR: Record<string, string> = { 김:'Kim', 이:'Lee', 박:'Park', 최:'Choi', 정:'Jung', 강:'Kang', 조:'Cho', 윤:'Yoon', 장:'Jang', 임:'Lim', 한:'Han', 오:'Oh', 서:'Seo', 신:'Shin', 권:'Kwon', 황:'Hwang', 안:'Ahn', 송:'Song', 류:'Ryu', 유:'Yoo', 전:'Jeon', 홍:'Hong', 고:'Ko', 문:'Moon', 양:'Yang', 손:'Son', 배:'Bae', 백:'Baek', 노:'Noh', 하:'Ha' };
// 받침 → 다음 'ㅇ'으로 넘어갈 때의 첫소리 번호 (ㅇ·ㅎ 받침은 넘어가지 않음)
const MOVE: Record<number, number> = { 1:0, 2:1, 4:2, 7:3, 8:5, 16:6, 17:7, 19:9, 20:10, 22:12, 23:14, 24:15, 25:16, 26:17 };

const split = (c: string) => { const n = c.charCodeAt(0) - 0xac00; return n < 0 || n > 11171 ? null : [Math.floor(n / 588), Math.floor((n % 588) / 28), n % 28]; };
const join = (a: number, b: number, c: number) => String.fromCharCode(0xac00 + a * 588 + b * 28 + c);

function roman(s: string) {
  const cs = [...s].map(split);
  return cs.map((x, k) => {
    if (!x) return '';
    const prevF = k ? cs[k - 1]?.[2] : 0;
    const ini = x[0] === 5 && prevF === 8 ? 'l' : I[x[0]];
    return ini + V[x[1]] + F[x[2]];
  }).join('');
}
function spoken(s: string) {
  const cs = [...s].map(split);
  const moved: number[] = [];
  for (let k = 1; k < cs.length; k++) {
    const p = cs[k - 1], c = cs[k];
    if (p && c && p[2] && c[0] === 11 && MOVE[p[2]] !== undefined) { c[0] = MOVE[p[2]]; p[2] = 0; moved.push(k); }
  }
  return { text: cs.map((x, k) => (x ? join(x[0], x[1], x[2]) : s[k])).join(''), moved };
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function NameCheck() {
  const [sur, setSur] = useState('');
  const [name, setName] = useState('');
  const ok = /^[가-힣]{1,2}$/.test(sur) && /^[가-힣]{1,3}$/.test(name);
  const sp = ok ? spoken(sur + name) : null;
  const rr = ok ? cap(roman(name)) : '';
  const surRR = ok ? cap(roman(sur)) : '';
  const field = 'w-full rounded-md border border-[#1E1E1E] bg-white px-4 py-3 text-base';
  return (
    <section className="bg-[#FAF8F3] border border-[#1E1E1E] rounded-lg p-5">
      <h3 className="text-lg font-bold mb-3">아기 이름 영문 표기·발음 확인</h3>
      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <label className="text-sm">성<input value={sur} onChange={e => setSur(e.target.value.trim())} placeholder="김" maxLength={2} className={field} /></label>
        <label className="text-sm">이름<input value={name} onChange={e => setName(e.target.value.trim())} placeholder="서윤" maxLength={3} className={field} /></label>
      </div>
      {ok && sp && (
        <div className="mt-4 space-y-2">
          <div className="rounded-md border border-[#1E1E1E] bg-[#F6E596] p-4">
            <div className="text-sm">로마자 표기 (이름 성 순서)</div>
            <b className="text-xl">{rr} {SUR[sur] || surRR}</b>
            {SUR[sur] && SUR[sur] !== surRR && <div className="text-sm mt-1">성은 많이 쓰는 표기 {SUR[sur]}, 표기법대로는 {surRR}</div>}
          </div>
          <div className="rounded-md border border-[#1E1E1E] bg-[#A9C2D1] p-4">
            <div className="text-sm">붙여 읽으면</div>
            <b className="text-xl">[{sp.text}]</b>
            <div className="text-sm mt-1">{sp.moved.length ? '받침이 다음 글자로 넘어가 소리가 달라져요. 소리 내어 불러 보세요.' : '받침이 넘어가지 않아 쓴 그대로 소리 나요.'}</div>
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-[#555]">국어의 로마자 표기법 기본 규칙으로 만든 참고값이에요. 여권 표기는 발급 때 정해요.</p>
    </section>
  );
}
