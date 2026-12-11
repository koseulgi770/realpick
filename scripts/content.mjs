// Builds the info/column content.
//   node scripts/content.mjs pre   -> src/content/posts.json (list for the React home page)
//   node scripts/content.mjs post  -> static HTML pages in dist/ (posts, lists, required pages, sitemap)
// Posts go live when `published: true` or their `date:` (KST) has come; SHOW_DRAFTS=1 shows all.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const site = JSON.parse(fs.readFileSync(path.join(root, "content/site.json"), "utf8"));
const showDrafts = process.env.SHOW_DRAFTS === "1";
const CATEGORY = { info: "육아 정보", column: "육아 칼럼", item: "육아템" };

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
    image: fs.existsSync(path.join(root, "public/images/posts", `${meta.slug}.jpg`)) ? `/images/posts/${meta.slug}.jpg` : "",
    body: m[2].trim(),
  };
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function md(body) {
  const out = [];
  let list = null;
  let para = [];
  const flush = () => {
    if (para.length) out.push(`<p>${para.map(esc).join("<br>")}</p>`);
    para = [];
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const line of body.split("\n")) {
    const t = line.trim();
    if (!t) { flush(); continue; }
    let mm;
    if ((mm = t.match(/^(#{2,3}) (.*)$/))) { flush(); const h = mm[1].length; out.push(`<h${h}>${esc(mm[2])}</h${h}>`); continue; }
    if ((mm = t.match(/^- (.*)$/))) {
      if (para.length) { out.push(`<p>${para.map(esc).join("<br>")}</p>`); para = []; }
      if (list !== "ul") { if (list) out.push(`</${list}>`); out.push("<ul>"); list = "ul"; }
      out.push(`<li>${esc(mm[1])}</li>`); continue;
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
  const css = `*{box-sizing:border-box}body{margin:0;font-family:'Noto Sans KR',sans-serif;background:#fcf8f4;color:#30241d;line-height:1.8}
a{color:inherit}header{background:rgba(232,112,79,.12)}
.wrap{max-width:760px;margin:0 auto;padding:0 20px}.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:14px 0}
.logo{font-weight:700;text-decoration:none}nav{display:flex;flex-wrap:wrap;gap:4px 14px}nav a{font-size:14px;color:#7a6658;text-decoration:none}nav a:hover{color:#e0704f}
main{padding:28px 0 48px}h1{font-size:26px;line-height:1.4;margin:6px 0 18px}h2{font-size:20px;margin:32px 0 8px}h3{font-size:17px;margin:24px 0 6px}
.cat{font-size:13px;color:#e0704f;text-decoration:none}.cards{list-style:none;padding:0;display:grid;gap:12px}
.cards li{background:#fff;border:1px solid #eadfd5;border-radius:12px;padding:14px 16px}.cards img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;margin-bottom:10px}.hero-img{display:block;width:100%;height:auto;border-radius:14px;margin:0 0 20px}.cards a{text-decoration:none;font-weight:600}
.cards p{margin:4px 0 0;font-size:14px;color:#7a6658}.banner{display:block;margin:36px 0 0;padding:16px 18px;border-radius:12px;background:#e8704f;color:#fff;text-decoration:none;font-weight:600}
.calc{display:block;margin:28px 0 0;padding:14px 18px;border-radius:12px;border:1px solid #eadfd5;background:#fff;text-decoration:none}
footer{border-top:1px solid #eadfd5;padding:20px 0;font-size:13px;color:#7a6658}footer a{margin-right:14px}`;

  const ads = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}" crossorigin="anonymous"></script>`;
  const banner = site.agilabUrl
    ? `<a class="banner" href="${esc(site.agilabUrl)}" rel="noopener">아기 이름이 아직 고민이라면 → 아기연구소 작명</a>`
    : "";

  const page = ({ title, description, pathName, body, withAds }) => `<!doctype html>
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | ${esc(site.siteName)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.siteUrl}${pathName}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="article">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700&display=swap" rel="stylesheet">
<style>${css}</style>${withAds ? "\n" + ads : ""}
</head><body>
<header><div class="wrap top"><a class="logo" href="/">${esc(site.siteName)}</a>
<nav><a href="/">혜택 계산기</a><a href="/info/">육아 정보</a><a href="/column/">육아 칼럼</a><a href="/item/">육아템</a><a href="/column/naming-5-checks/">이름 짓기</a><a href="/about/">소개</a></nav></div></header>
<main><div class="wrap">${body}</div></main>
<footer><div class="wrap"><a href="/about/">소개</a><a href="/contact/">연락처</a><a href="/privacy/">개인정보처리방침</a><br>© ${new Date().getFullYear()} ${esc(site.siteName)}</div></footer>
</body></html>`;

  const write = (rel, html) => {
    const file = path.join(dist, rel, "index.html");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  };
  const cards = (list) => `<ul class="cards">${list.map((p) => `<li>${p.image ? `<img src="${p.image}" alt="" loading="lazy">` : ""}<a href="${url(p)}">${esc(p.title)}</a><p>${esc(p.summary)}</p></li>`).join("")}</ul>`;

  for (const p of posts) {
    const others = posts.filter((o) => o.category === p.category && o.slug !== p.slug).slice(0, 3);
    write(url(p), page({
      title: p.title, description: p.summary || p.title, pathName: url(p), withAds: true,
      body: `<a class="cat" href="/${p.category}/">${CATEGORY[p.category]}</a><h1>${esc(p.title)}</h1>${p.image ? `<img class="hero-img" src="${p.image}" alt="${esc(p.title)}" width="1200" height="670">` : ""}${md(p.body)}
<a class="calc" href="/">받을 수 있는 임신·출산 혜택이 궁금하다면 → 혜택 계산기</a>${banner}
${others.length ? `<h2>같이 보면 좋은 글</h2>${cards(others)}` : ""}`,
    }));
  }
  for (const cat of Object.keys(CATEGORY)) {
    const list = posts.filter((p) => p.category === cat);
    write(`/${cat}/`, page({
      title: CATEGORY[cat], description: `${site.siteName} ${CATEGORY[cat]} 글 모음`, pathName: `/${cat}/`, withAds: list.length > 0,
      body: `<h1>${CATEGORY[cat]}</h1>${list.length ? cards(list) : "<p>글을 준비하고 있어요.</p>"}`,
    }));
  }

  const contact = site.contactEmail
    ? `<p>사이트 내용, 글 오류 제보, 제휴 문의는 아래 메일로 보내 주세요. 보통 2~3일 안에 답장드려요.</p><ul><li>이메일: <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a></li>${site.contactPhone ? `<li>전화: ${esc(site.contactPhone)}</li>` : ""}${site.contactAddress ? `<li>주소: ${esc(site.contactAddress)}</li>` : ""}</ul>`
    : `<p>사이트 내용, 글 오류 제보, 제휴 문의를 받고 있어요.</p>`;
  const required = {
    about: ["소개", `<h1>${esc(site.siteName)} 소개</h1>
<p>${esc(site.siteName)}는 임신과 출산, 신생아를 키우는 부모님이 꼭 챙겨야 할 정보를 정리하는 곳이에요.</p>
<h2>이런 글을 올려요</h2><ul><li>임신·출산 때 받을 수 있는 혜택을 계산해 보는 혜택 계산기</li><li>출생신고, 신생아 등록, 건강검진, 예방접종 같은 육아 정보</li><li>아기 이름 짓기, 산후조리원 고르기 같은 육아 칼럼</li></ul>
<h2>글을 쓰는 원칙</h2><p>정부 기관과 공식 사이트에서 확인한 내용을 바탕으로 쓰고, 제도가 바뀌면 글도 고쳐요. 신청 전에는 각 기관의 최신 안내를 한 번 더 확인해 주세요.</p>`],
    contact: ["연락처", `<h1>연락처</h1>${contact}`],
    privacy: ["개인정보처리방침", `<h1>개인정보처리방침</h1>
<p>${esc(site.siteName)}(이하 "사이트")는 방문자의 개인정보를 소중히 다루며 관련 법령을 지켜요.</p>
<h2>1. 수집하는 정보</h2><p>사이트는 회원가입을 받지 않아요. 혜택 계산기에 입력한 값은 브라우저 안에서만 계산에 쓰이고 서버에 저장하지 않아요.</p>
<h2>2. 쿠키와 광고</h2><p>사이트는 Google 애드센스 광고를 싣고 있어요. Google을 포함한 외부 업체는 쿠키를 사용해 방문자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 보여줄 수 있어요. 방문자는 <a href="https://adssettings.google.com" rel="noopener">Google 광고 설정</a>에서 맞춤 광고를 끌 수 있고, <a href="https://policies.google.com/technologies/ads" rel="noopener">Google 광고 정책</a>에서 자세한 내용을 볼 수 있어요.</p>
<h2>3. 방문 통계</h2><p>사이트 개선을 위해 방문 수, 접속 기기 같은 익명 통계를 볼 수 있어요. 이 정보로 개인을 알아볼 수는 없어요.</p>
<h2>4. 문의</h2><p>개인정보 관련 문의는 <a href="/contact/">연락처</a> 페이지를 이용해 주세요.</p>
<p>시행일: 2026년 12월 10일</p>`],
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
  const staticHome = `<div id="root"><h1>임신·출산 혜택 계산기</h1><p>2026년 최신 정책 기준으로 받을 수 있는 혜택을 계산해 드립니다.</p>${listBlock("info")}${listBlock("column")}${listBlock("item")}<p><a href="/about/">소개</a> <a href="/contact/">연락처</a> <a href="/privacy/">개인정보처리방침</a></p></div>`;
  // Tool pages: SPA shell at their own URL (React Router renders the tool).
  const TOOLS = { "/tools/due-date/": ["출산 예정일 계산기", "마지막 생리 시작일로 출산 예정일과 임신 주수를 계산합니다."], "/tools/baby-age/": ["아기 월령 계산기", "아기 생일로 오늘 몇 개월 며칠인지, 100일과 첫돌 날짜를 계산합니다."], "/tools/gender/": ["재미로 보는 아들·딸", "엄마 나이와 임신한 달로 보는 옛 속설, 재미로 보는 아들·딸 예측입니다."] };
  for (const [rel, [t, d]] of Object.entries(TOOLS)) {
    const f = path.join(dist, rel, "index.html");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, index.replace(/<title>[^<]*<\/title>/, `<title>${t} | 더리얼픽</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${d}`).replace('<div id="root"></div>', `<div id="root"><h1>${t}</h1><p>${d}</p></div>`));
  }
  index = index.replace('<div id="root"></div>', staticHome);
  fs.writeFileSync(indexFile, index);

  const urls = ["/", "/info/", "/column/", "/item/", "/about/", "/contact/", "/privacy/", "/tools/due-date/", "/tools/baby-age/", "/tools/gender/", ...posts.map(url)];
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
