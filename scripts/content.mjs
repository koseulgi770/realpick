// Builds the info/column content.
//   node scripts/content.mjs pre   -> src/content/posts.json (list for the React home page)
//   node scripts/content.mjs post  -> static HTML pages in dist/ (posts, lists, required pages, sitemap)
// Posts go live when `published: true` or their `date:` (KST) has come; SHOW_DRAFTS=1 shows all.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const site = JSON.parse(fs.readFileSync(path.join(root, "content/site.json"), "utf8"));
const showDrafts = process.env.SHOW_DRAFTS === "1";
const AGE = { "0-3": "0~3개월", "4-6": "4~6개월", "7-9": "7~9개월", "10-12": "10~12개월", "13-24": "13~24개월" };
const CATEGORY = { info: "육아 가이드", column: "육아 가이드", item: "월령별 놀이·템" };

function parse(file) {
  const raw = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`frontmatter missing: ${file}`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return {
    slug: meta.slug,
    title: meta.title,
    category: meta.category,
    summary: meta.summary || "",
    order: Number(meta.order || 0),
    published: meta.published === "true",
    date: meta.date || "",
    updated: meta.updated || "",
    age: meta.age || "",
    image: fs.existsSync(path.join(root, "public/images/posts", `${meta.slug}.jpg`)) ? `/images/posts/${meta.slug}.jpg` : "",
    body: m[2].trim(),
  };
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function md(body) {
  const out = [];
  let list = null;
  let para = [];
  let table = [];
  const inl = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/==(.+?)==/g, "<span class=\"rp-hl\">$1</span>").replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, "<a href=\"$2\">$1</a>").replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, "<a href=\"$2\" target=\"_blank\" rel=\"noopener\">$1</a>");
  const endTable = () => {
    if (!table.length) return;
    const rows = table.filter((r) => !/^\|?\s*:?-{2,}/.test(r)).map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
    out.push(`<div class="tbl"><table><thead><tr>${rows[0].map((c) => `<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    table = [];
  };
  const flush = () => {
    endTable();
    if (para.length) out.push(`<p>${para.map(inl).join("<br>")}</p>`);
    para = [];
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const line of body.split("\n")) {
    const t = line.trim();
    if (!t) { flush(); continue; }
    let mm;
    if ((mm = t.match(/^!\[([^\]]*)\]\((\/[^)\s]+)\)$/))) { flush(); out.push(`<div class="tbl"><img src="${mm[2]}" alt="${esc(mm[1])}" loading="lazy" style="display:block;width:100%;min-width:900px;height:auto;border:1px solid #1E1E1E;border-radius:8px"></div>`); continue; }
    if (t.startsWith("|")) { if (para.length || list) flush(); table.push(t); continue; }
    endTable();
    if ((mm = t.match(/^> (.*)$/))) { flush(); out.push(`<div class="key">${inl(mm[1])}</div>`); continue; }
    if ((mm = t.match(/^\d+\. (.*)$/))) {
      if (para.length) { out.push(`<p>${para.map(inl).join("<br>")}</p>`); para = []; }
      if (list !== "ol") { if (list) out.push(`</${list}>`); out.push("<ol>"); list = "ol"; }
      out.push(`<li>${inl(mm[1])}</li>`); continue;
    }
    if ((mm = t.match(/^(#{2,3}) (.*)$/))) { flush(); const h = mm[1].length; out.push(h === 2 ? `<h2 id="s${out.filter((x) => x.startsWith("<h2")).length + 1}">${esc(mm[2])}</h2>` : `<h${h}>${esc(mm[2])}</h${h}>`); continue; }
    if ((mm = t.match(/^- (.*)$/))) {
      if (para.length) { out.push(`<p>${para.map(esc).join("<br>")}</p>`); para = []; }
      if (list !== "ul") { if (list) out.push(`</${list}>`); out.push("<ul>"); list = "ul"; }
      out.push(`<li>${inl(mm[1])}</li>`); continue;
    }
    if (list) { out.push(`</${list}>`); list = null; }
    para.push(t);
  }
  flush();
  return out.join("\n");
}

const all = fs.readdirSync(path.join(root, "content/posts"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => parse(path.join(root, "content/posts", f)))
  .sort((a, b) => a.order - b.order);
// A post goes live when published is true or its date (KST) has come.
const todayKst = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
const posts = all.filter((p) => p.published || (p.date && p.date <= todayKst) || showDrafts);
const url = (p) => `/${p.category}/${p.slug}/`;

const mode = process.argv[2];

if (mode === "pre") {
  const dir = path.join(root, "src/content");
  fs.mkdirSync(dir, { recursive: true });
  const list = posts.map(({ body, ...rest }) => ({ ...rest, url: url(rest) }));
  fs.writeFileSync(path.join(dir, "posts.json"), JSON.stringify({ site, posts: list }, null, 2));
  console.log(`posts.json: ${list.length} posts`);
} else if (mode === "post") {
  const dist = path.join(root, "dist");
  const css = `*{box-sizing:border-box}.rp-kwd{font-weight:700;color:#1E1E1E}.rp-hl{font-weight:700;color:#1E1E1E;background:linear-gradient(transparent 52%,#F6E596 52%);padding:0 2px}body{margin:0;font-family:Pretendard,'Noto Sans KR',sans-serif;background:#F3EFE7;color:#1E1E1E;line-height:1.8;word-break:keep-all}
a{color:inherit}header{border-bottom:1px solid #1E1E1E}
.wrap{max-width:1100px;margin:0 auto;padding:0 20px}.narrow{max-width:760px;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px 28px;padding:18px 20px}.ic{font-size:20px;letter-spacing:10px}
.logo{font-weight:900;font-size:26px;text-decoration:none}.logo small{font-size:12px;font-weight:400;margin-left:6px}nav{display:flex;flex-wrap:wrap;gap:4px 16px}nav{gap:4px 0}nav a{font-size:15px;font-weight:500;text-decoration:none;padding-bottom:16px;margin-bottom:-19px}nav a+a:before{content:"·";margin:0 10px;font-weight:700}nav a.on{font-weight:800;box-shadow:inset 0 -3px #1E1E1E}
main{padding:28px 0 48px}h1{font-size:28px;line-height:1.35;margin:6px 0 14px;font-weight:900}h2{font-size:21px;margin:32px 0 8px}h3{font-size:17px;margin:24px 0 6px}
.cat{display:inline-block;font-size:13px;font-weight:700;background:#D15B2E;color:#fff;border-radius:999px;padding:3px 12px;text-decoration:none}
.phd{background:#A9C2D1;border:1px solid #1E1E1E;border-radius:8px 8px 0 0;padding:30px 22px 26px;margin:0}.phd h1{margin:14px 0 10px;font-size:30px}.phd .d{font-size:14px;color:#333}.sum{display:grid;grid-template-columns:1fr 1fr;border:1px solid #1E1E1E;border-top:0;border-radius:0 0 8px 8px;overflow:hidden;margin:0 0 24px}.sum div{padding:18px 10px;text-align:center;font-size:14px}.sum div:first-child{background:#F6E596;border-right:1px solid #1E1E1E}.sum b{display:block;font-size:20px;font-weight:900;margin-top:2px}.toc{border:1px solid #1E1E1E;margin:24px 0}.tbl{overflow-x:auto;margin:18px 0}.tbl table{width:100%;border-collapse:collapse;background:#FAF8F3;font-size:15px}.tbl th,.tbl td{border:1px solid #1E1E1E;padding:10px 12px;text-align:left;vertical-align:top}.tbl th{background:#F6E596;font-weight:800;white-space:nowrap}.key{border:1px solid #1E1E1E;border-left:6px solid #00704A;background:#FAF8F3;border-radius:8px;padding:14px 16px;margin:18px 0;font-weight:600}.toc h4{margin:0;background:#00704A;color:#fff;padding:12px 18px;font-size:19px;border-bottom:1px solid #1E1E1E}.toc ol{margin:0;padding:14px 18px 14px 40px;line-height:2.1}.toc a{text-decoration:none}
.hero-img{display:block;width:100%;height:auto;border:1px solid #1E1E1E;border-radius:8px;margin:0 0 22px}
.lhero{display:grid;grid-template-columns:1fr 1fr;border:1px solid #1E1E1E;border-radius:8px;overflow:hidden;margin-bottom:30px}.lhero .t{padding:48px 42px;display:flex;flex-direction:column;justify-content:center;gap:12px;border-right:1px solid #1E1E1E}.lhero h1{margin:0;font-size:36px;line-height:1.3}.lhero p{margin:0}.lhero .cat{align-self:flex-start}.lhero img{width:100%;height:100%;object-fit:cover;display:block;min-height:240px}
.btn{align-self:flex-start;display:inline-block;padding:10px 20px;border-radius:8px;border:1px solid #1E1E1E;border-radius:6px;font-weight:800;background:#F6E596;text-decoration:none}.btn.o{background:#D15B2E;color:#fff}
.cards.hl{grid-template-columns:repeat(2,1fr);gap:14px}.cards.hl li{border-radius:6px}.cards.hl .rc{display:grid;grid-template-columns:132px 1fr;margin:0;font-size:inherit;font-weight:400;color:#1E1E1E;min-height:112px}.cards.hl .rc:hover{background:#F6E596}.cards.hl .th{border-right:1px solid #1E1E1E;background:#EFECE6}.cards.hl .th img{width:100%;height:100%;aspect-ratio:auto;border:0;object-fit:cover}.cards.hl .bd{padding:14px 16px;display:flex;flex-direction:column;justify-content:center;min-width:0}.cards.hl .mt{font-size:12px;font-weight:700;color:#00704A;margin-bottom:5px}.cards.hl .tt{font-size:16px;font-weight:800;line-height:1.35;word-break:keep-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:5px}.cards.hl .ds{font-size:13px;color:#555;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media(max-width:768px){.cards.hl{grid-template-columns:1fr;gap:10px}.cards.hl .rc{grid-template-columns:108px 1fr}.cards.hl .bd{padding:12px 14px}.cards.hl .tt{font-size:15px}}.cards{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:28px}.mbar{border:1px solid #1E1E1E;border-radius:8px;background:#FAF8F3;padding:16px 18px;margin:0 0 30px}.mtop{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.mtop b{font-size:17px}.mtop span{border:1px solid #1E1E1E;border-radius:6px;padding:4px 12px;font-size:14px;cursor:pointer}.mtop span.on{background:#F6E596;font-weight:800}.mbar input{width:100%;accent-color:#00704A;height:28px}.mtick{display:flex;justify-content:space-between;font-size:12px;color:#555}.chips{display:flex;flex-wrap:nowrap;overflow-x:auto;scroll-snap-type:x proximity;gap:10px;margin:0 -20px 30px;padding:2px 20px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}.chips span{flex:none;white-space:nowrap;scroll-snap-align:start}.chips span{cursor:pointer;border:1px solid #1E1E1E;border-radius:8px;padding:8px 16px;background:#FAF8F3}.chips .on{background:#F6E596;font-weight:800}.pill{display:inline-block;background:#D15B2E;color:#fff;font-size:13px;font-weight:800;border-radius:999px;padding:2px 12px;margin-bottom:6px}.more{color:#00704A;font-size:14px;text-decoration:none;display:block;margin-top:8px}
.cards li{background:#FAF8F3;border:1px solid #1E1E1E;border-radius:8px;overflow:hidden}.cards img{display:block;width:100%;aspect-ratio:16/11;object-fit:cover;border-bottom:1px solid #1E1E1E}.cards .b{padding:16px 20px 20px}.cards em{font-style:normal;font-size:14px;color:#888}.cards em b{color:#00704A;font-weight:600}
.cards a{text-decoration:none;font-weight:600;font-size:17px;display:block;margin-top:4px;line-height:1.45}.cards p{margin:6px 0 0;font-size:14px;color:#555;line-height:1.5}
.banner{display:block;margin:36px 0 0;padding:16px 18px;border:1px solid #1E1E1E;border-radius:8px;background:#00704A;color:#fff;text-decoration:none;font-weight:700;text-align:center}
.calc{display:block;margin:28px 0 0;padding:14px 18px;border:1px solid #1E1E1E;border-radius:8px;background:#F6E596;text-decoration:none;font-weight:700}
.sec a{font-size:14px;text-decoration:none}.sec{display:flex;justify-content:space-between;align-items:center;margin:34px 0 14px}.sec h2{margin:0}
footer{border-top:1px solid #1E1E1E;padding:20px 0;font-size:13px;text-align:center}footer a{margin:0 7px}footer .disc{color:#555}.eb{border:1px solid #1E1E1E;border-radius:8px;background:#FAF8F3;padding:16px 18px;margin:32px 0 0;font-size:14px;line-height:1.7}.eb b{display:block;font-size:15px;margin-bottom:4px}.eb a{color:#00704A}
@media(max-width:760px){.top{padding:14px 20px 0;gap:0}.logo{font-size:28px}.ic{order:2}nav{order:3;width:calc(100% + 40px);margin:12px -20px 0;padding:12px 20px;border-top:1px solid #1E1E1E;flex-wrap:nowrap;overflow-x:auto;white-space:nowrap}nav a{padding-bottom:0;margin-bottom:0}nav a.on{box-shadow:none;text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}.lhero{grid-template-columns:1fr}.lhero .t{border-right:0;border-bottom:1px solid #1E1E1E;padding:24px}.lhero h1{font-size:25px}.cards{grid-template-columns:1fr 1fr;gap:12px}h1{font-size:24px}}
@media(max-width:480px){.cards{grid-template-columns:1fr}}`;

  const ads = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}" crossorigin="anonymous"></script>`;
  const banner = site.agilabUrl
    ? `<a class="banner" href="/tools/naming/">아기 이름이 아직 고민이라면 → 이름 후보 살펴보기</a>`
    : "";

  const page = ({ title, description, pathName, body, withAds }) => `<!doctype html>
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | ${esc(site.siteName)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.siteUrl}${pathName}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="article">
<link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css" rel="stylesheet">
<style>${css}</style>${withAds ? "\n" + ads : ""}
</head><body>
<header><div class="wrap top"><a class="logo" href="/">더리얼픽<small>육아정보</small></a>
<nav>${[["/","정부 지원금"],["/info/","육아 가이드"],["/item/","월령별 놀이·템"],["/naming/","아기 작명"]].map(([h,t])=>`<a href="${h}"${(h!=="/"&&pathName.startsWith(h))||(h==="/info/"&&pathName.startsWith("/column/"))||(h==="/naming/"&&/naming|hanja|dollimja|rename/.test(pathName))?' class="on"':""}>${t}</a>`).join("")}</nav></div></header>
<main><div class="wrap">${body}</div></main>
<footer><div class="wrap"><a href="/about/">소개</a><a href="/contact/">연락처</a><a href="/privacy/">개인정보처리방침</a><a href="/terms/">이용약관·면책</a><br><span class="disc">지원금·건강 정보와 계산 결과는 참고용이에요. 실제 지원은 주민센터·복지로에서, 아기 건강은 소아청소년과 전문의와 확인해 주세요.</span><br>상호: 리얼픽 | 사업자번호 492-19-02586 | 문의: iksgi@naver.com<br>더리얼픽 © therealpick.com</div></footer>
</body></html>`;

  const write = (rel, html) => {
    const file = path.join(dist, rel, "index.html");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  };
  const cards = (list) => `<ul class="cards hl">${list.map((p) => `<li${p.age ? ` data-age="${p.age}"` : ""}><a class="rc" href="${url(p)}"><span class="th">${p.image ? `<img src="${p.image}" alt="${esc(p.title)}" loading="lazy">` : ""}</span><span class="bd"><span class="mt">${p.category === "item" ? (p.age ? AGE[p.age] : "에디터 추천") : CATEGORY[p.category]} · ${Math.max(2, Math.round((p.body || "").length / 500))}분 읽기</span><b class="tt">${esc(p.title)}</b><span class="ds">${esc(p.summary || "")}</span></span></a></li>`).join("")}</ul>`;
  const CHIPS = { info: [["출생신고", "출생|등록|이름"], ["신생아 준비", "신생아|첫 달"], ["검진·접종", "검진|접종"], ["산후조리", "산후"], ["월령별 발달", "개월|간식|발진"], ["해외·전문가", "미국|WHO|해외|전문가"]], column: [["출생신고", "출생|등록|이름"], ["신생아 준비", "신생아|첫 달"], ["검진·접종", "검진|접종"], ["산후조리", "산후"], ["월령별 발달", "개월|간식|발진"], ["해외·전문가", "미국|WHO|해외|전문가"]], item: [["0~3개월 신생아", "신생아"], ["4~6개월 이유식", "이유식|간식"], ["7~12개월 놀이", "돌|세이펜|놀이"], ["산모 케어", "산모|산후"]] };
  const chipJs = `<script>document.querySelectorAll('.chips span').forEach(c=>c.onclick=()=>{document.querySelectorAll('.chips span').forEach(x=>x.classList.toggle('on',x===c));c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});const r=c.dataset.k&&new RegExp(c.dataset.k);document.querySelectorAll('.cards li').forEach(li=>li.style.display=!r||r.test(li.textContent)?'':'none')})</script>`;
  const monthBar = `<div class="chips" id="ages"><span class="on" data-a="">전체</span>${Object.entries(AGE).map(([k, t]) => `<span data-a="${k}">${t}</span>`).join("")}</div>`;
  const monthJs = `<script>(()=>{const c=document.querySelectorAll('#ages span');c.forEach(s=>s.onclick=()=>{c.forEach(x=>x.classList.toggle('on',x===s));const a=s.dataset.a;document.querySelectorAll('.cards li').forEach(li=>li.style.display=!a||li.dataset.age===a?'':'none')})})()</script>`;
  const HERO = { info: ["#A9C2D1", "공식 자료로 확인", "가이드 읽기", "임신부터 첫돌까지, 공식 자료로 확인한 육아 정보와 해외·전문가 이야기를 정리해요."], column: ["#A9C2D1", "공식 자료로 확인", "가이드 읽기", "임신부터 첫돌까지, 공식 자료로 확인한 육아 정보와 해외·전문가 이야기를 정리해요."], item: ["#F6E596", "고르는 기준", "자세히 보기", "개월 수에 맞는 놀이와 육아템, 고르는 기준을 정리해요."] };

  for (const p of posts) {
    const others = posts.filter((o) => o.category === p.category && o.slug !== p.slug).slice(0, 3);
    write(url(p), page({
      title: p.title, description: p.summary || p.title, pathName: url(p), withAds: true,
      body: `<div class="narrow"><div class="phd"><a class="cat" href="/${p.category}/">${CATEGORY[p.category]}${p.tag ? " · " + esc(p.tag) : ""}</a><h1>${esc(p.title)}</h1><div class="d">${p.date ? "작성일 " + p.date.replace(/-/g, ".") + (p.updated && p.updated > p.date ? " · 수정일 " + p.updated.replace(/-/g, ".") : "") + " · 더리얼픽 편집팀" : ""}</div></div>${p.summary ? `<div class="sum"><div>한눈에 보기<b>${esc(p.summary.split(/[,·]/)[0])}</b></div><div>읽는 시간<b>${Math.max(2, Math.round(p.body.length / 500))}분</b></div></div>` : ""}${(() => { const hs = [...p.body.matchAll(/^## (.*)$/gm)].map((m) => m[1]); return hs.length > 1 ? `<div class="toc"><h4>목차</h4><ol>${hs.map((h, i) => `<li><a href="#s${i + 1}">${esc(h)}</a></li>`).join("")}</ol></div>` : ""; })()}${p.image ? `<img class="hero-img" src="${p.image}" alt="${esc(p.title)}" width="1200" height="670">` : ""}${md(p.body)}
<div class="eb"><b>더리얼픽 편집팀</b>정부·공공기관과 의료기관이 낸 공식 자료를 확인해 정리하고, 확인한 자료는 글 아래에 남겨요. 제도가 바뀌면 글을 고쳐요. 이 글은 참고용 정보예요. <a href="/about/#policy">글을 쓰는 원칙 보기</a></div>
<a class="calc" href="/">받을 수 있는 임신·출산 혜택이 궁금하다면 → 혜택 계산기</a>${banner}
</div>${others.length ? `<div class="sec"><h2>같이 보면 좋은 글</h2><a href="/${p.category}/">더 보기 →</a></div>${cards(others)}` : ""}`,
    }));
  }
  for (const cat of Object.keys(CATEGORY)) {
    const list = posts.filter((p) => cat === "item" ? p.category === "item" : p.category !== "item");
    write(`/${cat}/`, page({
      title: CATEGORY[cat], description: `${site.siteName} ${CATEGORY[cat]} 글 모음`, pathName: `/${cat}/`, withAds: list.length > 0,
      body: list.length ? (() => { const [bg, tag, cta, intro] = HERO[cat]; const f = list.find((p) => p.image) || list[0]; return `<div class="lhero"><div class="t" style="background:${bg}"><span class="cat">${tag}</span><h1>${CATEGORY[cat]}</h1><p>${intro}</p></div>${fs.existsSync(`public/images/ui/hero-${cat === "column" ? "info" : cat}.jpg`) ? `<img src="/images/ui/hero-${cat === "column" ? "info" : cat}.jpg" alt="">` : f.image ? `<img src="${f.image}" alt="">` : ""}</div>${cat === "item" ? monthBar : `<div class="chips"><span class="on" data-k="">전체</span>${(CHIPS[cat] || []).map(([t, k]) => `<span data-k="${k}">${t}</span>`).join("")}</div>`}${cards(list)}${cat === "item" ? monthJs : chipJs}`; })() : `<h1>${CATEGORY[cat]}</h1><p>글을 준비하고 있어요.</p>`,
    }));
  }

  const namingPosts = posts.filter((p) => /naming|hanja|dollimja|rename/.test(p.slug));
  write("/naming/", page({
    title: "아기 이름 짓기", description: "아기 이름 짓기와 출생신고 전에 볼 작명 가이드 모음", pathName: "/naming/", withAds: true,
    body: `<div class="lhero"><div class="t" style="background:#A9C2D1"><span class="cat" style="background:#F6E596;color:#1E1E1E;border:1px solid #1E1E1E">아기연구소 연동</span><h1>우리 아기,<br>누구 닮았을까?</h1><p>엄마·아빠 생년월일로 보는 가족 관계지도와 맞춤 작명</p><a class="btn o" href="${esc(site.agilabUrl || "/tools/naming/")}">${site.agilabUrl ? "무료 분석 시작 →" : "영문 표기·발음 확인 →"}</a></div><img src="/images/ui/hero-naming.jpg" alt=""></div>
<div class="sec"><h2>작명 &amp; 출생신고 핵심 가이드</h2><a href="/column/">더 보기 →</a></div>${cards(namingPosts)}<a class="banner" href="/tools/naming/">이름 후보, 영문 표기와 붙여 읽은 발음 확인하기 →</a>${site.agilabUrl ? `<a class="banner" href="${esc(site.agilabUrl)}">아기연구소에서 우리 아기 이름 함께 고르기 →</a>` : ""}`,
  }));

  const contact = site.contactEmail
    ? `<p>사이트 내용, 글 오류 제보, 제휴 문의는 아래 메일로 보내 주세요. 보통 2~3일 안에 답장드려요.</p><ul><li>이메일: <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a></li>${site.contactPhone ? `<li>전화: ${esc(site.contactPhone)}</li>` : ""}${site.contactAddress ? `<li>주소: ${esc(site.contactAddress)}</li>` : ""}</ul>`
    : `<p>사이트 내용, 글 오류 제보, 제휴 문의를 받고 있어요.</p>`;
  const required = {
    about: ["소개", `<h1>${esc(site.siteName)} 소개</h1>
<p>${esc(site.siteName)}는 임신과 출산, 신생아를 키우는 부모님이 꼭 챙겨야 할 정보를 정리하는 곳이에요.</p>
<h2>이런 글을 올려요</h2><ul><li>임신·출산 때 받을 수 있는 혜택을 계산해 보는 혜택 계산기</li><li>출생신고, 신생아 등록, 건강검진, 예방접종 같은 육아 정보</li><li>아기 이름 짓기, 산후조리원 고르기 같은 육아 칼럼</li><li>육아템을 고르는 기준과 종류별 비교 (광고나 협찬이 있으면 글에 밝혀요)</li><li>이름 영문 표기·발음 확인 도구와, 가족 관계지도·작명을 돕는 아기연구소 연동 서비스</li></ul>
<h2 id="policy">글을 쓰는 원칙</h2><ul><li><b>공식 자료 먼저:</b> 지원금·출생신고·검진·접종 같은 제도 정보는 복지로, 정부24, 국민건강보험공단, 질병관리청, 대법원 전자가족관계등록시스템 같은 공식 안내를 기준으로 써요.</li><li><b>출처와 확인일 표시:</b> 글 아래에 확인한 자료 링크와 확인한 날짜를 적어요. 확인하지 못한 금액이나 수치는 쓰지 않아요.</li><li><b>해외 자료는 출처째로:</b> 해외 기관·전문가의 권고를 소개할 때는 원문 링크를 달고, 우리나라 상황과 다른 점을 함께 적어요.</li><li><b>바뀌면 고치기:</b> 제도가 바뀌거나 틀린 내용을 제보받으면 확인 뒤 글을 고쳐요.</li><li><b>광고·제휴 표시:</b> 광고나 제휴 링크가 들어간 글은 글 안에 밝혀요.</li></ul><p>신청 전에는 각 기관의 최신 안내를 한 번 더 확인해 주세요. 아기 건강에 관한 판단은 꼭 의료진과 상의해 주세요.</p>
<h2>운영 정보</h2><ul><li>상호: 리얼픽</li><li>사업자등록번호: 492-19-02586</li><li>문의: <a href="/contact/">연락처</a> 페이지</li></ul>`],
    terms: ["이용약관·면책", `<h1>이용약관·면책 안내</h1>
<h2>1. 정보의 성격</h2><p>사이트의 지원금·제도·발달·건강 정보와 계산기 결과는 이해를 돕기 위한 참고용이에요. 실제 지원 대상과 금액은 주민센터·복지로 같은 담당 기관에서, 아기 건강은 소아청소년과 전문의에게 꼭 확인해 주세요.</p>
<h2>2. 정확성과 수정</h2><p>글을 쓸 때 공식 자료를 확인하지만, 제도는 바뀔 수 있어요. 틀린 내용을 발견하면 <a href="/contact/">연락처</a>로 알려 주세요. 확인 뒤 고쳐요.</p>
<h2>3. 광고와 제휴 링크</h2><p>사이트에는 Google 애드센스 광고가 실려요. 일부 글에는 쿠팡 파트너스 같은 제휴 링크가 들어갈 수 있고, 그 경우 "이 글에는 제휴 링크가 있으며 구매 시 일정액의 수수료를 받을 수 있어요"처럼 글 안에 밝혀요.</p>
<h2>4. 외부 링크</h2><p>글에 연결된 외부 사이트의 내용과 운영은 그 사이트의 책임이에요.</p>
<h2>5. 저작권</h2><p>사이트의 글과 사진을 허락 없이 그대로 옮겨 쓰지 말아 주세요. 출처를 밝힌 짧은 인용과 링크 공유는 괜찮아요.</p>
<p>시행일: 2026년 12월 18일</p>`],
    contact: ["연락처", `<h1>연락처</h1>${contact}`],
    privacy: ["개인정보처리방침", `<h1>개인정보처리방침</h1>
<p>${esc(site.siteName)}(이하 "사이트")는 방문자의 개인정보를 소중히 다루며 관련 법령을 지켜요.</p>
<h2>1. 수집하는 정보</h2><p>사이트는 회원가입을 받지 않아요. 혜택 계산기에 입력한 값은 브라우저 안에서만 계산에 쓰이고 서버에 저장하지 않아요. 출산 준비물 체크리스트에 체크한 내용은 방문자 기기의 브라우저 저장공간(localStorage)에만 남고, 브라우저 데이터를 지우면 함께 지워져요.</p>
<h2>2. 쿠키와 광고</h2><p>사이트는 Google 애드센스 광고를 싣고 있어요. Google을 포함한 외부 업체는 쿠키를 사용해 방문자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 보여줄 수 있어요. 방문자는 <a href="https://adssettings.google.com" rel="noopener">Google 광고 설정</a>에서 맞춤 광고를 끌 수 있고, <a href="https://policies.google.com/technologies/ads" rel="noopener">Google 광고 정책</a>에서 자세한 내용을 볼 수 있어요.</p>
<h2>3. 방문 통계</h2><p>사이트 개선을 위해 방문 수, 접속 기기 같은 익명 통계를 볼 수 있어요. 이 정보로 개인을 알아볼 수는 없어요.</p>
<h2>4. 문의</h2><p>개인정보 관련 문의는 <a href="/contact/">연락처</a> 페이지를 이용해 주세요.</p>
<h2>5. 기기 저장소(localStorage) 이용 안내</h2><p>출산 준비물 체크리스트 선택 내역, 임신 주수 기록 같은 편의 기능 데이터는 서버로 보내거나 수집하지 않아요. 이용자 기기의 브라우저 저장소(localStorage)에만 저장되고, 브라우저 기록이나 사이트 데이터를 지우면 초기화돼요.</p>
<h2>6. 도구에서 고른 사진 처리 안내</h2><p>'각도법 셀프 측정기' 등에서 이용자가 고른 초음파 사진 같은 이미지 파일은 이용자 기기의 브라우저 안에서만 화면에 보여 줘요. 외부 서버로 올리거나 저장하지 않아요.</p>
<h2>7. 정보 이용 안내</h2><p>사이트의 지원금·제도·건강 정보와 계산 결과는 참고용이에요. 실제 지원 여부와 금액은 각 기관에, 아기 건강은 의료진에게 꼭 확인해 주세요. 사이트 정보로 생긴 결정의 책임은 이용자에게 있어요.</p>
<p>시행일: 2026년 12월 12일</p>`],
  };
  for (const [slug, [title, body]] of Object.entries(required)) {
    write(`/${slug}/`, page({ title, description: `${site.siteName} ${title}`, pathName: `/${slug}/`, withAds: false, body }));
  }

  // Static copy of the home page so crawlers see text before React loads.
  const indexFile = path.join(dist, "index.html");
  let index = fs.readFileSync(indexFile, "utf8");
  const listBlock = (cat) => {
    const list = posts.filter((p) => p.category === cat).slice(0, 4);
    return list.length ? `<h2>${CATEGORY[cat]}</h2><ul>${list.map((p) => `<li><a href="${url(p)}">${esc(p.title)}</a> - ${esc(p.summary)}</li>`).join("")}</ul>` : "";
  };
  const staticHome = `<div id="root"><h1>임신·출산 혜택 계산기</h1><p>2026년 출생아 기준으로 받을 수 있는 혜택을 미리 계산해 봐요. 신청 전에는 주민센터나 복지로에서 확인해 주세요.</p>${listBlock("info")}${listBlock("column")}${listBlock("item")}<p><a href="/about/">소개</a> <a href="/contact/">연락처</a> <a href="/privacy/">개인정보처리방침</a></p></div>`;
  // Tool pages: SPA shell at their own URL (React Router renders the tool).
  const TOOLINFO = JSON.parse(fs.readFileSync(path.join(root, "src/content/tools.json"), "utf8"));
  const TOOLS = Object.fromEntries(Object.entries(TOOLINFO).map(([k, v]) => [`/tools/${k}/`, [v.title, v.desc, `<h1>${esc(v.title)}</h1><p>${esc(v.desc)}</p><h2>이렇게 계산해요</h2><p>${esc(v.intro)}</p>${v.guide ? `<h2>${esc(v.guideTitle)}</h2>${v.guide.map(g => `<p>${esc(g).replace(/\*\*([^*]+)\*\*/g, '<span class="rp-kwd">$1</span>').replace(/==([^=]+)==/g, '<span class="rp-hl">$1</span>')}</p>`).join("")}<p><small>${esc(v.note || "")}</small></p>` : ""}<h2>자주 묻는 질문</h2>${v.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}`]]));
  for (const [rel, [t, d, html]] of Object.entries(TOOLS)) {
    const f = path.join(dist, rel, "index.html");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, index.replace(/<title>[^<]*<\/title>/, `<title>${t} | 더리얼픽</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${d}`).replace('<div id="root"></div>', `<div id="root">${html}</div>`));
  }
  index = index.replace('<div id="root"></div>', staticHome);
  fs.writeFileSync(indexFile, index);

  const urls = ["/", "/info/", "/naming/", "/column/", "/item/", "/about/", "/contact/", "/privacy/", "/terms/", ...Object.keys(TOOLS), ...posts.map(url)];
  fs.writeFileSync(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${site.siteUrl}${u}</loc></url>`).join("\n")}
</urlset>
`);
  console.log(`static pages: ${posts.length} posts + lists + required pages (drafts ${showDrafts ? "shown" : "hidden"})`);
} else {
  console.error("usage: node scripts/content.mjs pre|post");
  process.exit(1);
}
