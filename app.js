/* 晨光與茶席｜盧廣仲 Crowd Lu 非官方歌迷誌 — 主應用程式 */

const state = loadState();

const ui = {
  route: 'home',
  quoteIndex: 0,
  musicCategory: '全部',
  musicSort: 'newest',
  musicQuery: '',
  travelTab: 'fuji',
  fujiSeason: 'spring',
  communityTag: '全部',
  inquiryDraftText: '',
  collectionTab: 'music',
  deferredInstallPrompt: null,
  countdownTimer: null
};

const ROUTES = ['home', 'music', 'travel', 'community', 'collection'];

const viewRoot = document.getElementById('view-root');
const modalOverlay = document.getElementById('modal-overlay');
const modalBody = document.getElementById('modal-body');
const searchOverlay = document.getElementById('search-overlay');
const searchInput = document.getElementById('global-search-input');
const searchResults = document.getElementById('search-results');

/* ---------- 工具函式 ---------- */
function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showToast(message) {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  stack.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    window.setTimeout(() => el.remove(), 260);
  }, 2400);
}

async function copyText(text, successMsg = '已複製到剪貼簿') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      ta.remove();
      if (!copied) throw new Error('clipboard unavailable');
    }
    showToast(successMsg);
  } catch {
    showToast('無法自動複製，請手動選取文字');
  }
}

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const recordBag = [];
let lastRecordId;
function drawRecord() {
  if (!recordBag.length) recordBag.push(...MUSIC_WORKS.map(w => w.id));
  const choices = recordBag.length > 1 ? recordBag.filter(id => id !== lastRecordId) : recordBag;
  const chosen = choices[Math.floor(Math.random() * choices.length)];
  recordBag.splice(recordBag.indexOf(chosen), 1);
  lastRecordId = chosen;
  openWorkModal(chosen);
}

function getWorkById(id) {
  return MUSIC_WORKS.find((w) => w.id === id);
}

function getTourById(id) {
  return FUJI_TOURS.find((t) => t.id === id);
}

function getSpotById(id) {
  return TAIWAN_SPOTS.find((s) => s.id === id);
}

function formatTWD(n) {
  return `NT$ ${Number(n || 0).toLocaleString('zh-Hant-TW')}`;
}

function hasDateOverlap(cart) {
  const counts = {};
  for (const item of cart) {
    counts[item.date] = (counts[item.date] || 0) + 1;
  }
  return Object.keys(counts).filter((d) => counts[d] > 1);
}

function updateNavBadges() {
  const totalFav = state.favMusic.length + state.favTravel.length;
  const dCount = document.getElementById('desktop-fav-count');
  const mBadge = document.getElementById('mobile-fav-badge');
  const mDot = document.getElementById('mobile-cart-dot');
  if (dCount) {
    dCount.hidden = totalFav === 0;
    dCount.textContent = String(totalFav);
  }
  if (mBadge) {
    mBadge.hidden = totalFav === 0;
    mBadge.textContent = String(totalFav);
  }
  if (mDot) {
    mDot.hidden = state.cart.length === 0;
  }
}

/* ---------- 路由與導覽 ---------- */
function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#/, '').split('?')[0].trim().toLowerCase();
  return ROUTES.includes(raw) ? raw : 'home';
}

function navigate(route, opts = {}) {
  const target = ROUTES.includes(route) ? route : 'home';
  if (window.location.hash !== `#${target}`) {
    window.location.hash = `#${target}`;
  } else {
    renderRoute(target, opts);
  }
}

function setActiveNav(route) {
  document.querySelectorAll('a[data-route]').forEach((el) => {
    const active = el.dataset.route === route;
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}

function stopCountdown() {
  if (ui.countdownTimer) {
    window.clearInterval(ui.countdownTimer);
    ui.countdownTimer = null;
  }
}

function renderRoute(route, opts = {}) {
  stopCountdown();
  ui.route = route;
  document.documentElement.dataset.route = route;
  setActiveNav(route);
  updateNavBadges();

  const titles = {
    home: '晨光與茶席｜盧廣仲 Crowd Lu 非官方歌迷誌',
    music: '音樂作品｜晨光與茶席（盧廣仲非官方歌迷誌）',
    travel: '旅遊探索｜晨光與茶席（富士山四季與台灣散步）',
    community: '歌迷交流｜晨光與茶席（非官方應援社群）',
    collection: '個人收藏｜晨光與茶席（收藏・筆記・PWA 設定）'
  };
  document.title = titles[route] || titles.home;

  // 重新觸發頁面轉場動畫
  viewRoot.style.animation = 'none';
  void viewRoot.offsetWidth;
  viewRoot.style.animation = '';

  if (route === 'home') renderHome();
  else if (route === 'music') renderMusic();
  else if (route === 'travel') renderTravel();
  else if (route === 'community') renderCommunity();
  else if (route === 'collection') renderCollection();

  if (!opts.keepScroll) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

/* ---------- 音樂卡片 HTML ---------- */
function renderWorkCard(work) {
  const isFav = state.favMusic.includes(work.id);
  return `
    <article class="work-card reveal" data-work="${esc(work.id)}">
      <div class="work-cover">
        <button type="button" class="cover-open" data-action="open-work" data-id="${esc(work.id)}" aria-label="查看${esc(work.title)}作品介紹"><img src="${esc(work.cover)}" alt="${esc(work.title)} ${esc(work.coverKind)}" loading="lazy" decoding="async" /></button>
        <span class="work-year-tag">${esc(work.year)}</span>
        <button type="button" class="work-fav-btn ${isFav ? 'active' : ''}" aria-pressed="${isFav}" data-action="toggle-fav-music" data-id="${esc(work.id)}" aria-label="${isFav ? '取消收藏' : '收藏'}${esc(work.title)}" title="${isFav ? '取消收藏' : '加入收藏'}">
          <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
      </div>
      <div class="work-body">
        <span class="work-cat">${esc(work.category)} · ${esc(work.mood)}</span>
        <h3>${esc(work.title)}</h3>
        <p>${esc(work.summary)}</p>
        <div class="work-footer">
          <button type="button" class="btn btn-primary btn-sm" data-action="open-work" data-id="${esc(work.id)}">作品介紹 →</button>
          <a class="btn-text" href="${esc(work.officialUrl)}" target="_blank" rel="noopener noreferrer">相關資料 ↗</a>
        </div>
      </div>
    </article>
  `;
}

/* ---------- 頁面 1：首頁 ---------- */
function renderHome() {
  stopCountdown();
  const q = MORNING_QUOTES[ui.quoteIndex % MORNING_QUOTES.length];
  const qSaved = state.favQuotes.includes(q.id);


  viewRoot.innerHTML = `
    <section class="coast">
      <img class="panorama" src="./sunny-live.webp" alt="盧廣仲戴著黑框眼鏡，在晴朗的草地音樂節上笑著彈木吉他的插畫" fetchpriority="high">
      <div class="container coast-type">
        <h1>盧廣仲<span lang="en">Crowd Lu</span></h1>
        <p class="tagline">從一頓早餐，<br>聽見<strong>一百種生活</strong>。</p>
        <div class="festival-actions"><button type="button" data-go="music" class="listen">探索音樂作品 <span aria-hidden="true">↗</span></button>
          <button type="button" class="record-ticket" data-action="draw-record" aria-label="抽張唱片，隨機查看一件音樂作品"><i aria-hidden="true"></i>抽張唱片</button>
        </div>
      </div>
    </section>
    <section class="container shelf" aria-label="心情選歌">
      <div class="shelf-head"><h2>今天想聽點什麼？</h2><button type="button" data-go="music">全部作品 →</button></div>
      <div class="sleeves">
        ${[['morning-beauty','早晨提神'],['he-r','有點想家'],['fraction','想起某人'],['engraved','深夜獨處']].map(([id,label])=>{const w=getWorkById(id);return `<button type="button" data-action="open-work" data-id="${id}">
          <span class="jacket"><img src="${esc(w.cover)}" alt=""><i aria-hidden="true"></i></span>
          <span class="song-name"><small>${label}</small><strong>${esc(w.title)}</strong></span></button>`}).join('')}
      </div>
    </section>
    <section class="container feature-pair">
       <button type="button" data-go="travel"><img src="./fuji-spring.jpg" alt="" loading="lazy"><span>跟著歌聲去旅行<small>富士山四季與台灣散步路線　→</small></span></button>
       <button type="button" data-action="open-work" data-id="heartbreakfast"><img src="./record-heartbreakfast.png" alt="" loading="lazy"><span>傷心早餐店<small>走進盧廣仲的翻唱專輯　→</small></span></button>
    </section>
    <section class="section-block container">
      <div class="profile-grid">
        <article class="card reveal reveal-d1">
          <p class="eyebrow">Artist Profile</p>
          <h2 style="font-family:var(--font-serif);font-size:1.55rem;margin:0 0 6px;letter-spacing:0.06em;">關於小隊長</h2>
          <p style="margin:0;color:var(--ink-secondary);font-size:14.5px;line-height:1.85;">
            盧廣仲的音樂以吉他創作與貼近生活的觀察聞名，從臺南仁德一路唱進臺北小巨蛋與世界舞台，在溫暖與幽默之間，成為無數歌迷的日常陪伴。
          </p>
          <ul class="bio-list">
            <li><span>出生</span><strong>${esc(SITE_INFO.birth)}</strong></li>
            <li><span>求學</span><strong>${esc(SITE_INFO.education)}</strong></li>
            <li><span>成就</span><strong>${esc(SITE_INFO.achievement)}</strong></li>
            <li><span>特色</span><strong>${esc(SITE_INFO.signatures)}</strong></li>
          </ul>
          <div class="awards-strip" aria-label="三金大滿貫肯定">
            <div class="award-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>
              <strong>金曲獎</strong>
              <small>新人・作曲・年度歌曲</small>
            </div>
            <div class="award-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m12 2 3 6.5 7 .9-5.1 4.9 1.3 7L12 18l-6.2 3.3 1.3-7L2 9.4l7-.9z"/></svg>
              <strong>金馬獎</strong>
              <small>最佳原創電影歌曲</small>
            </div>
            <div class="award-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
              <strong>金鐘獎</strong>
              <small>男主角・潛力新人</small>
            </div>
          </div>
        </article>

        <article class="card countdown-card reveal reveal-d2">
          <div>
            <span class="countdown-badge">新年倒數 · 臺灣時間 UTC+8</span>
            <h3>${esc(SITE_INFO.newYearEvent.title)}</h3>
            <p>${esc(SITE_INFO.newYearEvent.subtitle)}</p>
          </div>
          <div class="countdown-grid" id="cd-grid" aria-label="距離新年剩餘時間">
            <div class="cd-cell"><strong id="cd-days">--</strong><span>天</span></div>
            <div class="cd-cell"><strong id="cd-hours">--</strong><span>小時</span></div>
            <div class="cd-cell"><strong id="cd-mins">--</strong><span>分鐘</span></div>
            <div class="cd-cell"><strong id="cd-secs">--</strong><span>秒</span></div>
          </div>
          <p id="cd-done" hidden style="font-weight:600;color:var(--matcha-deep);margin-bottom:14px;">2027 新年快樂！記得吃早餐。</p>
          <div class="countdown-actions">
            <button type="button" class="btn btn-primary btn-sm" id="btn-export-ics">加入行事曆 (.ics)</button>
            <a class="btn btn-outline btn-sm" href="${esc(SITE_INFO.newYearEvent.sourceUrl)}" target="_blank" rel="noopener noreferrer">市府公告 ↗</a>
          </div>
        </article>
      </div>
    </section>

    <section class="section-block container">
      <div class="section-head">
        <div>
          <p class="eyebrow">Chronicle</p>
          <h2>音樂歷程</h2>
          <p>從首張專輯到全情歌翻唱企劃，串起不同階段的聲音風景。</p>
        </div>
        <button type="button" class="btn-text" data-go="music">查看全部作品 →</button>
      </div>
      <div class="timeline-grid">
        ${TIMELINE.map((item, idx) => `
          <article class="timeline-item reveal reveal-d${idx + 1}">
            <div>
              <div class="timeline-year">${esc(item.year)}</div>
              <h3>${esc(item.title)}</h3>
              <p>${esc(item.desc)}</p>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:10px;border-top:1px solid var(--border);">
              <button type="button" class="btn-text" data-action="open-work" data-id="${esc(item.workId)}">站內介紹</button>
              <a class="btn-text" style="color:var(--ink-muted);" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">原始資料 ↗</a>
            </div>
          </article>
        `).join('')}
      </div>
    </section>

    <section class="section-block container">
      <div class="dual-grid">
        <article class="card quote-card reveal">
          <div>
            <p class="eyebrow">Morning Note</p>
            <h2 style="font-family:var(--font-serif);font-size:1.35rem;margin:0;">晨間靈感</h2>
            <p class="quote-text" id="daily-quote-text">${esc(q.text)} <small class="quote-attribution">站內創作小語</small></p>
            <div class="quote-meta">
              <span>氛圍：${esc(q.mood)}</span>
              <span>早餐提案：${esc(q.breakfast)}</span>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button type="button" class="btn btn-primary btn-sm" id="btn-next-quote">換一句靈感</button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-fav-quote">${qSaved ? '★ 已收藏句子' : '☆ 收藏這一句'}</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-copy-quote">複製文字</button>
          </div>
        </article>

        <article class="card listening-feature reveal">
          <p class="eyebrow">Live archive</p>
          <h2>在歌聲裡相遇</h2>
          <div class="listening-feature-media">
            <img src="${esc(getWorkById('adult-live').cover)}" alt="2019 大人中演唱會宣傳海報" loading="lazy" />
            <div><strong>2019 · 大人中演唱會</strong><p>十一週年的現場記憶，從台北小巨蛋連續三場演出出發。</p>
            <button type="button" class="btn btn-primary btn-sm" data-action="open-work" data-id="adult-live">探索現場作品 →</button></div>
          </div>
        </article>
      </div>
    </section>


  `;

  startCountdown();
  document.getElementById('btn-export-ics')?.addEventListener('click', exportNewYearICS);
  document.getElementById('btn-next-quote')?.addEventListener('click', () => {
    ui.quoteIndex = (ui.quoteIndex + 1) % MORNING_QUOTES.length;
    renderHome();
  });
  document.getElementById('btn-fav-quote')?.addEventListener('click', () => {
    const cur = MORNING_QUOTES[ui.quoteIndex % MORNING_QUOTES.length];
    const idx = state.favQuotes.indexOf(cur.id);
    if (idx >= 0) {
      state.favQuotes.splice(idx, 1);
      showToast('已從收藏移除晨間一句');
    } else {
      state.favQuotes.push(cur.id);
      showToast('已收藏至「個人收藏 → 我的筆記」');
    }
    saveState(state);
    renderHome();
  });
  document.getElementById('btn-copy-quote')?.addEventListener('click', () => {
    const cur = MORNING_QUOTES[ui.quoteIndex % MORNING_QUOTES.length];
    copyText(`「${cur.text}」\n早餐提案：${cur.breakfast}\n— 晨光與茶席（盧廣仲非官方歌迷誌）`);
  });
}

function startCountdown() {
  const target = new Date(SITE_INFO.newYearEvent.targetISO).getTime();
  const update = () => {
    const dEl = document.getElementById('cd-days');
    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-mins');
    const sEl = document.getElementById('cd-secs');
    const doneEl = document.getElementById('cd-done');
    const gridEl = document.getElementById('cd-grid');
    if (!dEl) return;

    const diff = target - Date.now();
    if (diff <= 0) {
      if (gridEl) gridEl.hidden = true;
      if (doneEl) doneEl.hidden = false;
      stopCountdown();
      return;
    }
    const secTotal = Math.floor(diff / 1000);
    const days = Math.floor(secTotal / 86400);
    const hours = Math.floor((secTotal % 86400) / 3600);
    const mins = Math.floor((secTotal % 3600) / 60);
    const secs = secTotal % 60;
    dEl.textContent = String(days).padStart(2, '0');
    hEl.textContent = String(hours).padStart(2, '0');
    mEl.textContent = String(mins).padStart(2, '0');
    sEl.textContent = String(secs).padStart(2, '0');
  };
  update();
  if (target > Date.now()) ui.countdownTimer = window.setInterval(update, 1000);
}

function exportNewYearICS() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CrowdLuFanArchive//ZH-HANT//TW',
    'BEGIN:VEVENT',
    'UID:crowdlu-2027-newyear@fan-archive',
    'DTSTAMP:20261224T000000Z',
    'DTSTART:20261231T160000Z',
    'DTEND:20261231T160500Z',
    'SUMMARY:2027 新年倒數提醒',
    'DESCRIPTION:非官方新年提醒，並非演出預約。',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '2027-taipei-newyear-crowdlu.ics';
  a.click();
  URL.revokeObjectURL(url);
  showToast('已下載行事曆檔案 (.ics)');
}

/* ---------- 頁面 2：音樂作品 ---------- */
function filteredMusic() {
  let items = MUSIC_WORKS.slice();
  if (ui.musicCategory !== '全部') {
    items = items.filter((w) => w.category === ui.musicCategory);
  }
  const query = ui.musicQuery.trim().toLowerCase();
  if (query) items = items.filter(w => [w.title,w.englishTitle,w.year,...w.tracks].join(' ').toLowerCase().includes(query));
  if (ui.musicSort === 'newest') items.sort((a, b) => b.year - a.year);
  else if (ui.musicSort === 'oldest') items.sort((a, b) => a.year - b.year);
  else if (ui.musicSort === 'fav') {
    items.sort((a, b) => Number(state.favMusic.includes(b.id)) - Number(state.favMusic.includes(a.id)) || b.year - a.year);
  }

  return items;
}
function musicResults(items) {
  return items.length ? `<div class="music-grid">${items.map(renderWorkCard).join('')}</div>` : '<div class="empty-state"><p>找不到符合條件的作品。</p><button type="button" class="btn btn-outline" data-action="reset-music">清除搜尋和篩選</button></div>';
}
function renderMusic() {
  const cats = ['全部', '錄音室專輯', '翻唱專輯', '代表單曲', '影視配樂', '精選現場'];
  const items = filteredMusic();
  viewRoot.innerHTML = `
    <div class="container">
      <header class="page-intro">
        <div class="page-intro-grid">
          <div>
            <p class="eyebrow">Discography Archive</p>
            <h1>音樂作品</h1>
            <p>收錄 9 件代表專輯、翻唱企劃、影視主題曲與現場紀實。點選作品即可查看介紹、收藏及記錄聽歌筆記。</p>
          </div>
          <div class="vertical-note" aria-hidden="true">歌聲與晨光</div>
        </div>
      </header>

      <div class="music-find">
        <label for="music-query">作品搜尋</label>
        <input id="music-query" type="search" class="input" placeholder="輸入歌曲、專輯或年份…" value="${esc(ui.musicQuery)}" />
        <span id="music-result-count" aria-live="polite">${items.length} / ${MUSIC_WORKS.length} 件作品</span>
      </div>

      <div class="toolbar">
        <div class="pill-group" role="tablist" aria-label="音樂作品分類">
          ${cats.map((c) => `
            <button type="button" class="pill-btn ${ui.musicCategory === c ? 'active' : ''}" data-music-cat="${esc(c)}" role="tab" aria-selected="${ui.musicCategory === c}">${esc(c)}</button>
          `).join('')}
        </div>
        <select class="select-clean" id="music-sort-select" aria-label="排序方式">
          <option value="newest" ${ui.musicSort === 'newest' ? 'selected' : ''}>年份：新到舊</option>
          <option value="oldest" ${ui.musicSort === 'oldest' ? 'selected' : ''}>年份：舊到新</option>
          <option value="fav" ${ui.musicSort === 'fav' ? 'selected' : ''}>排序：我的最愛優先</option>
        </select>
      </div>

      <div id="music-results">${musicResults(items)}</div>
      <p class="source-disclaimer">作品封面及演出海報權利歸原權利人；各作品詳情附圖片來源。</p>
    </div>
  `;

  document.getElementById('music-query')?.addEventListener('input', (e) => {
    ui.musicQuery = e.target.value;
    const list = filteredMusic();
    document.getElementById('music-results').innerHTML = musicResults(list);
    document.getElementById('music-result-count').textContent = `${list.length} / ${MUSIC_WORKS.length} 件作品`;
  });
  viewRoot.querySelectorAll('[data-music-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.musicCategory = btn.dataset.musicCat;
      renderMusic();
    });
  });
  document.getElementById('music-sort-select')?.addEventListener('change', (e) => {
    ui.musicSort = e.target.value;
    renderMusic();
  });
}

/* ---------- 頁面 3：旅遊探索 ---------- */
function renderTravel() {
  const season = FUJI_SEASONS.find((s) => s.id === ui.fujiSeason) || FUJI_SEASONS[0];
  const overlaps = hasDateOverlap(state.cart);
  const cartTotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.people, 0);

  viewRoot.innerHTML = `
    <div class="container">
      <header class="page-intro">
        <div class="page-intro-grid">
          <div>
            <p class="eyebrow">Travel Notes &amp; Walking Map</p>
            <h1>旅遊探索</h1>
            <p>探索富士山的四季與台灣散步地標；旅行內容為歌迷靈感提案，並非盧廣仲本人推薦。</p>
          </div>
          <div class="vertical-note" aria-hidden="true">四季與遠行</div>
        </div>
      </header>

      <div class="toolbar">
        <div class="pill-group" role="tablist" aria-label="旅遊探索分類">
          <button type="button" class="pill-btn ${ui.travelTab === 'fuji' ? 'active' : ''}" data-travel-tab="fuji">富士山四季特輯</button>
          <button type="button" class="pill-btn ${ui.travelTab === 'taiwan' ? 'active' : ''}" data-travel-tab="taiwan">台灣音樂散步</button>
        </div>
        <button type="button" class="btn btn-soft btn-sm" id="btn-open-cart-drawer">
          行程草稿（${state.cart.length}）
        </button>
      </div>

      ${ui.travelTab === 'fuji' ? `
        <section class="season-stage reveal" data-season-theme="${esc(season.id)}" aria-label="富士山四季風景切換">
          <div class="season-photo">
            <img src="${esc(season.image)}" alt="富士山${esc(season.label)}季風景：${esc(season.title)}" id="season-hero-img" />
            <span class="season-credit">${esc(season.credit)}</span>
          </div>
          <div class="season-panel">
            <div>
              <p class="eyebrow">Four Seasons</p>
              <div class="season-tabs" role="tablist" aria-label="選擇季節">
                ${FUJI_SEASONS.map((s) => `
                  <button type="button" class="season-tab ${s.id === season.id ? 'active' : ''}" data-season="${esc(s.id)}" aria-pressed="${s.id === season.id}">${esc(s.label)}</button>
                `).join('')}
              </div>
              <div class="season-info">
                <h3>${esc(season.label)} · ${esc(season.title)}</h3>
                <p class="season-months">推薦賞景：${esc(season.months)}</p>
                <p>${esc(season.note)}</p>
              </div>
            </div>
            <p style="font-size:12px;color:var(--ink-muted);margin:18px 0 0;border-top:1px solid var(--border);padding-top:10px;">
              ※ 此為自助規劃示範，金額為預算範例，並非售票、訂位或旅行社報價。
            </p>
          </div>
        </section>

        <div class="section-head" style="margin-top:12px;">
          <div>
            <p class="eyebrow">Curated Itineraries</p>
            <h2>富士山旅行提案</h2>
            <p>選擇日期與人數，估算旅費、儲存行程並檢查日期重疊；不會產生實際訂單。</p>
          </div>
        </div>

        <div class="tour-grid">
          ${FUJI_TOURS.map((t) => {
            const isFav = state.favTravel.includes(t.id);
            return `
              <article class="tour-card reveal">
                <div class="tour-media">
                  <img src="${esc(t.image)}" alt="${esc(t.title)}的風景示意" loading="lazy" decoding="async" /><span class="image-note">風景示意</span>
                  <button type="button" class="work-fav-btn ${isFav ? 'active' : ''}" data-action="toggle-fav-travel" data-id="${esc(t.id)}" aria-label="${isFav ? '取消收藏' : '收藏'}${esc(t.title)}">
                    <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                  </button>
                </div>
                <div class="tour-body">
                  <span class="tour-code">${esc(t.region)}</span>
                  <h3>${esc(t.title)}</h3>
                  <p>${esc(t.description)}</p>
                  <div class="tour-specs">
                    <span class="tag-chip">${esc(t.duration)}</span>
                    <span class="tag-chip">${esc(t.season)}</span>
                    <span class="tag-chip">${esc(t.highlights)}</span>
                  </div>
                  <div class="tour-price-row">
                    <div>
                      <span class="price-label">示範預算 / 人</span>
                      <span class="price-now">${formatTWD(t.price)}</span>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" data-action="open-tour" data-id="${esc(t.id)}">查看行程 →</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <div class="cart-banner">
          <div>
            <strong>目前行程草稿：${state.cart.length} 筆行程</strong>
            <p style="margin:2px 0 0;font-size:13.5px;color:var(--ink-secondary);">
              預估總額 ${formatTWD(cartTotal)}${overlaps.length ? ` · ⚠️ 注意：${overlaps.join('、')} 有同日行程重疊` : ''}
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="btn-view-cart-bottom">管理行程草稿</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-handoff-inquiry" ${state.cart.length === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>帶入歌迷交流詢問</button>
          </div>
        </div>
      ` : `
        <div class="spot-grid">
          ${TAIWAN_SPOTS.map((spot) => {
            const isFav = state.favTravel.includes(spot.id);
            return `
              <article class="tour-card reveal">
                <div class="tour-media">
                  <img src="${esc(spot.image)}" alt="${esc(spot.title)}的主題情境圖" loading="lazy" decoding="async" /><span class="image-note">情境示意 · 非景點實拍</span>
                  <button type="button" class="work-fav-btn ${isFav ? 'active' : ''}" data-action="toggle-fav-travel" data-id="${esc(spot.id)}" aria-label="${isFav ? '取消收藏' : '收藏'}${esc(spot.title)}">
                    <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                  </button>
                </div>
                <div class="tour-body">
                  <span class="tour-code">${esc(spot.region)} · ${esc(spot.tag)}</span>
                  <h3>${esc(spot.title)}</h3>
                  <p>${esc(spot.description)}</p>
                  <div class="tour-specs">
                    <span class="tag-chip">${esc(spot.region)}</span>
                    <span class="tag-chip">${esc(spot.bestTime)}</span>
                    <span class="tag-chip">${esc(spot.relatedSong)}</span>
                  </div>
                  <div class="tour-price-row">
                    <small style="color:var(--ink-muted);max-width:60%;">${esc(spot.tips)}</small>
                    <a class="btn btn-soft btn-sm" href="${esc(spot.mapUrl)}" target="_blank" rel="noopener noreferrer">開地圖 ↗</a>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;

  viewRoot.querySelectorAll('[data-travel-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.travelTab = btn.dataset.travelTab;
      renderTravel();
    });
  });
  viewRoot.querySelectorAll('[data-season]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.fujiSeason = btn.dataset.season;
      renderTravel();
    });
  });
  document.getElementById('btn-open-cart-drawer')?.addEventListener('click', openCartModal);
  document.getElementById('btn-view-cart-bottom')?.addEventListener('click', openCartModal);
  document.getElementById('btn-handoff-inquiry')?.addEventListener('click', () => {
    if (!state.cart.length) return;
    ui.inquiryDraftText = buildInquiryText();
    navigate('community');
    showToast('已將行程草稿帶入「行程詢問」表單');
  });
}

function buildInquiryText() {
  if (!state.cart.length) {
    return '您好，我想詢問關於富士山四季行程與歌迷交流相關資訊。';
  }
  const lines = ['【晨光與茶席｜行程詢問草稿】'];
  let total = 0;
  state.cart.forEach((item, i) => {
    const sub = item.unitPrice * item.people;
    total += sub;
    lines.push(`${i + 1}. ${item.title}｜${item.date}｜${item.people} 人｜${formatTWD(sub)}`);
  });
  lines.push(`預估總額：${formatTWD(total)}`);
  const overlaps = hasDateOverlap(state.cart);
  if (overlaps.length) lines.push(`備註：日期 ${overlaps.join('、')} 有行程重疊，請協助確認時間安排。`);
  return lines.join('\n');
}

/* ---------- 頁面 4：歌迷交流 ---------- */
function renderCommunity() {
  const tags = ['全部', '音樂感想', '演唱會回憶', '早餐打卡', '旅途分享'];
  const filtered = ui.communityTag === '全部'
    ? state.posts
    : state.posts.filter((p) => p.tag === ui.communityTag);

  const totalVotes = WEEKLY_POLL.options.reduce((sum, o) => sum + o.baseVotes + (state.pollVote === o.id ? 1 : 0), 0);
  const inquiryValue = ui.inquiryDraftText || buildInquiryText();

  viewRoot.innerHTML = `
    <div class="container">
      <header class="page-intro">
        <div class="page-intro-grid">
          <div>
            <p class="eyebrow">Fan Community</p>
            <h1>歌迷交流</h1>
            <p>寫下你的聽歌故事、早安打卡或投票互動。留言與投票僅儲存在你的瀏覽器，不會公開給其他訪客。</p>
          </div>
          <div class="vertical-note" aria-hidden="true">同路與共鳴</div>
        </div>
      </header>

      <div class="community-layout">
        <div>
          <section class="card">
            <p class="eyebrow">Leave a Note</p>
            <h2 style="font-family:var(--font-serif);font-size:1.35rem;margin:0 0 14px;">寫給小隊長與同好的一句話</h2>
            <form class="form-grid" id="post-form">
              <div class="form-row-2">
                <div class="field">
                  <label for="post-author">暱稱</label>
                  <input class="input" id="post-author" maxlength="24" placeholder="例如：愛吃蛋餅的旅人" required />
                </div>
                <div class="field">
                  <label for="post-tag">分類主題</label>
                  <select class="input" id="post-tag">
                    <option value="音樂感想">音樂感想</option>
                    <option value="演唱會回憶">演唱會回憶</option>
                    <option value="早餐打卡">早餐打卡</option>
                    <option value="旅途分享">旅途分享</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label for="post-message">留言內容</label>
                <textarea class="textarea" id="post-message" maxlength="280" placeholder="分享一首最近循環播放的歌、一段散步回憶，或今天吃了什麼早餐…" required></textarea>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                <small style="color:var(--ink-muted);">僅儲存於此裝置</small>
                <div class="post-submit"><small id="post-count">0 / 280</small><button type="submit" class="btn btn-primary btn-sm">儲存本機留言</button></div>
              </div>
            </form>
          </section>

          <div class="toolbar" style="margin-top:24px;margin-bottom:10px;">
            <div class="pill-group">
              ${tags.map((t) => `
                <button type="button" class="pill-btn ${ui.communityTag === t ? 'active' : ''}" data-post-filter="${esc(t)}">${esc(t)}</button>
              `).join('')}
            </div>
          </div>

          <div class="post-list">
            ${filtered.map((p) => {
              const liked = state.likedPosts.includes(p.id);
              return `
                <article class="post-card reveal">
                  <div class="post-head">
                    <div class="post-author">
                      <span class="post-avatar" aria-hidden="true">${esc(p.mood || '🌿')}</span>
                      <div>
                        <strong>${esc(p.author)}</strong>
                        <small>${esc(p.date)} · ${esc(p.tag)}${p.isMine ? "" : " · 示範留言"}</small>
                      </div>
                    </div>
                    ${p.isMine ? `<button type="button" class="btn-text" style="color:var(--accent-warm);font-size:12px;" data-action="delete-post" data-id="${esc(p.id)}">刪除</button>` : ''}
                  </div>
                  <p class="post-msg">${esc(p.message)}</p>
                  <div class="post-actions">
                    <button type="button" class="like-btn ${liked ? 'liked' : ''}" aria-pressed="${liked}" data-action="like-post" data-id="${esc(p.id)}">
                      ${liked ? '♥' : '♡'} <span>${Number(p.likes) + (liked ? 1 : 0)}</span>
                    </button>
                    <button type="button" class="btn-text" style="color:var(--ink-muted);font-size:12.5px;" data-action="copy-post" data-id="${esc(p.id)}">複製分享</button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>

        <aside style="display:grid;gap:20px;">
          <section class="card">
            <p class="eyebrow">Weekly Poll</p>
            <h2 style="font-family:var(--font-serif);font-size:1.25rem;margin:0 0 6px;">歌迷偏好小投票</h2>
            <p style="margin:0;font-size:13.8px;color:var(--ink-muted);">${esc(WEEKLY_POLL.question)}</p>
            <div class="poll-options">
              ${WEEKLY_POLL.options.map((opt) => {
                const count = opt.baseVotes + (state.pollVote === opt.id ? 1 : 0);
                const pct = totalVotes ? Math.round((count / totalVotes) * 100) : 0;
                const selected = state.pollVote === opt.id;
                return `
                  <button type="button" class="poll-option ${selected ? 'selected' : ''}" data-poll-opt="${esc(opt.id)}">
                    <span class="poll-bar" style="width:${state.pollVote ? pct : 0}%;"></span>
                    <span class="poll-row">
                      <span>${selected ? '✓ ' : ''}${esc(opt.label)}</span>
                      ${state.pollVote ? `<strong>${pct}%</strong>` : ''}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
            <p style="margin:12px 0 0;font-size:12px;color:var(--ink-muted);">
              ${state.pollVote ? `感謝參與！目前累計 ${totalVotes} 票（含本機示範基數）。` : '選擇你的偏好；圖表包含示範票數，並非線上調查。'}
            </p>
          </section>

          <section class="card">
            <p class="eyebrow">Itinerary Inquiry</p>
            <h2 style="font-family:var(--font-serif);font-size:1.25rem;margin:0 0 6px;">行程詢問與站長聯絡</h2>
            <p style="margin:0 0 12px;font-size:13px;color:var(--ink-muted);">
              延續站長聯絡：${esc(SITE_INFO.maintainer.name)} · ${esc(SITE_INFO.maintainer.location)}
            </p>
            <textarea class="textarea" id="inquiry-textarea" style="min-height:110px;font-size:13px;">${esc(inquiryValue)}</textarea>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
              <button type="button" class="btn btn-primary btn-sm" id="btn-copy-inquiry">複製行程資訊</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-copy-line">複製 LINE 連結</button>
              <a class="btn btn-soft btn-sm" href="${esc(SITE_INFO.maintainer.threadsUrl)}" target="_blank" rel="noopener noreferrer">Threads ↗</a>
              <a class="btn btn-soft btn-sm" href="${esc(SITE_INFO.maintainer.mapUrl)}" target="_blank" rel="noopener noreferrer">地圖 ↗</a>
            </div>
          </section>

          <section class="card">
            <p class="eyebrow">Official Links</p>
            <h2 style="font-family:var(--font-serif);font-size:1.2rem;margin:0 0 4px;">官方社群傳送門</h2>
            <p style="margin:0;font-size:12.5px;color:var(--ink-muted);">以下皆為外部官方公開頁面。</p>
            <div class="social-links-grid">
              <a class="social-link-row" href="https://www.instagram.com/captain.lu/" target="_blank" rel="noopener noreferrer"><span>Instagram · @captain.lu</span><span>↗</span></a>
              <a class="social-link-row" href="https://www.facebook.com/Captain.Lu/" target="_blank" rel="noopener noreferrer"><span>Facebook · Captain.Lu</span><span>↗</span></a>
              <a class="social-link-row" href="https://x.com/hiposition" target="_blank" rel="noopener noreferrer"><span>X · @hiposition</span><span>↗</span></a>
              <a class="social-link-row" href="https://www.team-ear.com/artists_detail.php?id=7" target="_blank" rel="noopener noreferrer"><span>添翼創越工作室</span><span>↗</span></a>
              <a class="social-link-row" href="https://www.universal-music.co.jp/crowd-lu/" target="_blank" rel="noopener noreferrer"><span>Universal Music Japan</span><span>↗</span></a>
            </div>
          </section>
        </aside>
      </div>
    </div>
  `;

  document.getElementById('post-message')?.addEventListener('input', e => {
    document.getElementById('post-count').textContent = `${e.target.value.length} / 280`;
  });
  document.getElementById('post-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const author = document.getElementById('post-author').value.trim();
    const tag = document.getElementById('post-tag').value;
    const message = document.getElementById('post-message').value.trim();
    if (!author || !message) return;
    const moodMap = { 音樂感想: '🎧', 演唱會回憶: '🎸', 早餐打卡: '🍳', 旅途分享: '🌿' };
    state.posts.unshift({
      id: `p-${Date.now()}`,
      author,
      tag,
      mood: moodMap[tag] || '☕',
      message,
      date: todayStr(),
      likes: 0,
      isMine: true
    });
    saveState(state);
    showToast('留言已儲存於本機');
    renderCommunity();
  });

  viewRoot.querySelectorAll('[data-post-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.communityTag = btn.dataset.postFilter;
      renderCommunity();
    });
  });

  viewRoot.querySelectorAll('[data-poll-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pollVote = btn.dataset.pollOpt;
      saveState(state);
      showToast('已記錄你的投票！');
      renderCommunity();
    });
  });

  document.getElementById('btn-copy-inquiry')?.addEventListener('click', () => {
    const val = document.getElementById('inquiry-textarea')?.value || '';
    ui.inquiryDraftText = val;
    copyText(val, '已複製行程詢問資訊');
  });
  document.getElementById('btn-copy-line')?.addEventListener('click', () => {
    copyText(SITE_INFO.maintainer.lineUrl, '已複製站長 LINE 好友連結');
  });
}

/* ---------- 頁面 5：個人收藏 ---------- */
function renderCollection() {
  const favWorks = state.favMusic.map(getWorkById).filter(Boolean);
  const favTours = state.favTravel.map((id) => getTourById(id) || getSpotById(id)).filter(Boolean);
  const favQuotes = MORNING_QUOTES.filter((q) => state.favQuotes.includes(q.id));
  const overlaps = hasDateOverlap(state.cart);
  const totalCart = state.cart.reduce((sum, i) => sum + i.unitPrice * i.people, 0);
  const themePref = getThemePref();

  viewRoot.innerHTML = `
    <div class="container">
      <header class="page-intro">
        <div class="page-intro-grid">
          <div>
            <p class="eyebrow">My Archive &amp; Preferences</p>
            <h1>個人收藏</h1>
            <p>集中管理你收藏的音樂、旅遊路線、行程草稿、聽歌筆記與 PWA 安裝設定，資料儲存於此瀏覽器，清除網站資料時可能遺失。</p>
          </div>
          <div class="vertical-note" aria-hidden="true">私藏與日常</div>
        </div>
      </header>

      <div class="stats-grid reveal">
        <div class="stat-tile"><strong>${favWorks.length}</strong><span>收藏音樂</span></div>
        <div class="stat-tile"><strong>${favTours.length}</strong><span>旅遊收藏</span></div>
        <div class="stat-tile"><strong>${state.cart.length}</strong><span>行程草稿</span></div>
        <div class="stat-tile"><strong>${state.notes.length + favQuotes.length}</strong><span>筆記與佳句</span></div>
      </div>

      <div class="toolbar">
        <div class="pill-group" role="tablist">
          <button type="button" class="pill-btn ${ui.collectionTab === 'music' ? 'active' : ''}" data-col-tab="music">音樂收藏</button>
          <button type="button" class="pill-btn ${ui.collectionTab === 'travel' ? 'active' : ''}" data-col-tab="travel">旅遊與行程</button>
          <button type="button" class="pill-btn ${ui.collectionTab === 'notes' ? 'active' : ''}" data-col-tab="notes">我的筆記</button>
          <button type="button" class="pill-btn ${ui.collectionTab === 'settings' ? 'active' : ''}" data-col-tab="settings">設定與 PWA</button>
        </div>
      </div>

      ${ui.collectionTab === 'music' ? (
        favWorks.length
          ? `<div class="music-grid">${favWorks.map(renderWorkCard).join('')}</div>`
          : `<div class="empty-state"><p>還沒有收藏任何音樂作品。</p><button type="button" class="btn btn-primary btn-sm" data-go="music">前往探索音樂</button></div>`
      ) : ''}

      ${ui.collectionTab === 'travel' ? `
        <div style="display:grid;gap:24px;">
          <section>
            <h2 style="font-family:var(--font-serif);font-size:1.3rem;margin:0 0 12px;">富士山行程草稿</h2>
            ${overlaps.length ? `<div class="overlap-warning">⚠️ 注意：日期 ${esc(overlaps.join('、'))} 有多個行程排在同一天，請確認時間是否重疊。</div>` : ''}
            ${state.cart.length ? `
              <div style="display:grid;gap:10px;">
                ${state.cart.map((item) => `
                  <div class="cart-item">
                    <div>
                      <strong>${esc(item.title)}</strong>
                      <div style="font-size:13px;color:var(--ink-muted);margin-top:2px;">
                        ${esc(item.date)} · ${item.people} 人 · ${esc(item.duration)}
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:12px;">
                      <strong style="font-family:var(--font-latin);font-size:1.25rem;color:var(--matcha-deep);">${formatTWD(item.unitPrice * item.people)}</strong>
                      <button type="button" class="btn btn-outline btn-sm" data-action="remove-cart" data-id="${esc(item.id)}">移除</button>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="cart-banner">
                <strong>預估總額：${formatTWD(totalCart)}</strong>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" id="btn-copy-cart">複製清單文字</button>
                  <button type="button" class="btn btn-primary btn-sm" id="btn-cart-to-comm">帶入交流詢問</button>
                </div>
              </div>
            ` : `<div class="empty-state"><p>行程草稿目前是空的。</p><button type="button" class="btn btn-primary btn-sm" data-go="travel">前往規劃行程</button></div>`}
          </section>

          <section>
            <h2 style="font-family:var(--font-serif);font-size:1.3rem;margin:0 0 12px;">已收藏的行程與散步地標</h2>
            ${favTours.length ? `
              <div class="tour-grid">
                ${favTours.map((t) => `
                  <article class="tour-card">
                    <div class="tour-media">
                      <img src="${esc(t.image)}" alt="${esc(t.title)}的風景示意" loading="lazy" decoding="async" /><span class="image-note">風景示意</span>
                      <button type="button" class="work-fav-btn active" data-action="toggle-fav-travel" data-id="${esc(t.id)}" aria-label="取消收藏">
                        <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                      </button>
                    </div>
                    <div class="tour-body">
                      <span class="tour-code">${esc(t.region)}</span>
                      <h3>${esc(t.title)}</h3>
                      <p>${esc(t.region)}</p>
                      <div class="tour-price-row">
                        <a class="btn-text" href="${esc(t.mapUrl)}" target="_blank" rel="noopener noreferrer">開地圖 ↗</a>
                        ${t.price ? `<button type="button" class="btn btn-soft btn-sm" data-action="open-tour" data-id="${esc(t.id)}">選擇日期</button>` : ''}
                      </div>
                    </div>
                  </article>
                `).join('')}
              </div>
            ` : `<div class="empty-state"><p>尚未收藏任何景點或行程。</p></div>`}
          </section>
        </div>
      ` : ''}

      ${ui.collectionTab === 'notes' ? `
        <div class="community-layout">
          <section class="card">
            <h2 style="font-family:var(--font-serif);font-size:1.3rem;margin:0 0 12px;">新增聽歌／生活筆記</h2>
            <form class="form-grid" id="note-form">
              <div class="field">
                <label for="note-title">標題</label>
                <input class="input" id="note-title" maxlength="40" placeholder="例如：雨天最適合的一張專輯" required />
              </div>
              <div class="field">
                <label for="note-body">內容</label>
                <textarea class="textarea" id="note-body" maxlength="400" placeholder="寫下此刻的心情、歌曲推薦或下次旅行計畫…" required></textarea>
              </div>
              <div>
                <button type="submit" class="btn btn-primary btn-sm">儲存筆記</button>
              </div>
            </form>

            <div class="post-list">
              ${state.notes.map((n) => `
                <article class="post-card">
                  <div class="post-head">
                    <strong>${esc(n.title)}</strong>
                    <button type="button" class="btn-text" style="color:var(--accent-warm);font-size:12px;" data-action="delete-note" data-id="${esc(n.id)}">刪除</button>
                  </div>
                  <p class="post-msg">${esc(n.body)}</p>
                  <small style="color:var(--ink-muted);">更新於 ${esc(n.updatedAt)}</small>
                </article>
              `).join('')}
            </div>
          </section>

          <aside class="card">
            <h2 style="font-family:var(--font-serif);font-size:1.25rem;margin:0 0 12px;">收藏的晨間一句</h2>
            ${favQuotes.length ? `
              <div style="display:grid;gap:12px;">
                ${favQuotes.map((fq) => `
                  <div style="padding:14px;border-radius:12px;background:var(--bg);border:1px solid var(--border);">
                    <p style="font-family:var(--font-serif);margin:0 0 6px;">「${esc(fq.text)}」</p>
                    <small style="color:var(--ink-muted);">早餐提案：${esc(fq.breakfast)}</small>
                  </div>
                `).join('')}
              </div>
            ` : `<p style="color:var(--ink-muted);font-size:13.5px;">回首頁點選「收藏這一句」，就能保留在這裡喔。</p>`}
          </aside>
        </div>
      ` : ''}

      ${ui.collectionTab === 'settings' ? `
        <section class="card" style="max-width:780px;">
          <div class="setting-row">
            <div>
              <h4>外觀主題模式</h4>
              <p>自由切換「米白和紙（淺色）」、「墨苔夜（深色）」或跟隨系統設定。</p>
            </div>
            <div class="pill-group">
              <button type="button" class="pill-btn ${themePref === 'light' ? 'active' : ''}" data-set-theme="light">淺色米白</button>
              <button type="button" class="pill-btn ${themePref === 'dark' ? 'active' : ''}" data-set-theme="dark">深色墨苔</button>
              <button type="button" class="pill-btn ${themePref === 'auto' ? 'active' : ''}" data-set-theme="auto">跟隨系統</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <h4>安裝至手機主畫面（PWA）</h4>
              <p>支援 iPhone、iPad Safari、Android Chrome 與電腦桌面安裝為獨立 App 視窗，支援離線瀏覽。</p>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-install-settings">安裝指引 / 立即安裝</button>
          </div>

          <div class="setting-row">
            <div>
              <h4>備份與還原個人資料</h4>
              <p>將你的收藏、行程草稿、投票、留言與筆記匯出為 JSON 檔案，或從先前備份還原。</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="btn-export-json">匯出 JSON</button>
              <label class="btn btn-soft btn-sm" style="cursor:pointer;">
                匯入 JSON
                <input type="file" id="input-import-json" accept="application/json" hidden />
              </label>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <h4>重設示範資料</h4>
              <p>將本機收藏、留言與投票恢復為初始預設狀態（此操作無法復原）。</p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" style="color:var(--accent-warm);border-color:var(--accent-warm);" id="btn-reset-all">重設資料</button>
          </div>
        </section>
      ` : ''}
    </div>
  `;

  viewRoot.querySelectorAll('[data-col-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.collectionTab = btn.dataset.colTab;
      renderCollection();
    });
  });

  document.getElementById('btn-copy-cart')?.addEventListener('click', () => copyText(buildInquiryText(), '已複製行程草稿'));
  document.getElementById('btn-cart-to-comm')?.addEventListener('click', () => {
    ui.inquiryDraftText = buildInquiryText();
    navigate('community');
    showToast('已帶入歌迷交流詢問單');
  });

  document.getElementById('note-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('note-title').value.trim();
    const body = document.getElementById('note-body').value.trim();
    if (!title || !body) return;
    state.notes.unshift({
      id: `n-${Date.now()}`,
      title,
      body,
      updatedAt: todayStr()
    });
    saveState(state);
    showToast('筆記已儲存');
    renderCollection();
  });

  viewRoot.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setThemePref(btn.dataset.setTheme);
      showToast('已切換主題外觀');
      renderCollection();
    });
  });

  document.getElementById('btn-install-settings')?.addEventListener('click', triggerInstallFlow);

  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    const blob = new Blob([exportBackup(state)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crowd-lu-fan-backup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已匯出 JSON 備份檔');
  });

  document.getElementById('input-import-json')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const next = importBackup(String(reader.result));
        Object.assign(state, next);
        updateNavBadges();
        showToast('備份還原成功！');
        renderCollection();
      } catch (err) {
        showToast(err.message || '匯入失敗，請確認檔案格式');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('btn-reset-all')?.addEventListener('click', () => {
    openConfirmModal('重設本機示範資料？', '這將清除你在本裝置上的自訂留言、筆記與行程草稿，恢復為初始內容。', () => {
      const fresh = resetState();
      Object.assign(state, fresh);
      updateNavBadges();
      showToast('已恢復初始示範資料');
      renderCollection();
    });
  });
}

/* ---------- 彈窗：音樂詳情 ---------- */
function openWorkModal(workId) {
  const work = getWorkById(workId);
  if (!work) return;
  const isFav = state.favMusic.includes(work.id);

  modalBody.innerHTML = `
    <div class="modal-detail-grid">
      <div class="modal-cover">
        <img src="${esc(work.cover)}" alt="${esc(work.title)} ${esc(work.coverKind)}" />
        <a class="cover-source" href="${esc(work.coverSource)}" target="_blank" rel="noopener noreferrer">圖片來源：${esc(work.coverCredit)} ↗</a>
      </div>
      <div>
        <p class="eyebrow">${esc(work.year)} · ${esc(work.category)}</p>
        <h2 class="modal-title" id="modal-title">${esc(work.title)}</h2>
        <p style="margin:0 0 12px;color:var(--accent-gold);font-family:var(--font-latin);font-size:1.1rem;font-style:italic;">${esc(work.englishTitle)}</p>
        <p style="margin:0 0 12px;font-size:14.5px;color:var(--ink-secondary);line-height:1.8;">${esc(work.summary)}</p>
        <div class="tour-specs" style="margin-bottom:14px;">
          <span class="tag-chip">${esc(work.label)}</span>
          ${work.awards.map((a) => `<span class="tag-chip" style="background:var(--accent-gold-soft);color:var(--ink);">${esc(a)}</span>`).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <button type="button" class="btn btn-outline btn-sm" id="modal-fav-btn">${isFav ? '★ 已收藏' : '☆ 收藏作品'}</button>
          <a class="btn btn-soft btn-sm" href="${esc(work.officialUrl)}" target="_blank" rel="noopener noreferrer">作品來源 ↗</a>
          <button type="button" class="btn btn-outline btn-sm" id="modal-share-btn">複製介紹</button>
        </div>
        <h3 style="font-size:13px;letter-spacing:0.12em;color:var(--matcha);margin:16px 0 8px;">曲目 / Track list</h3>
        <ul class="track-list">
          ${work.tracks.map((tr, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(tr)}</li>`).join('')}
        </ul>
        <form id="modal-note-form" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);">
          <label for="modal-note-input" style="display:block;font-size:12.5px;font-weight:600;color:var(--ink-secondary);margin-bottom:6px;">快速記錄聽歌筆記（存入個人收藏）</label>
          <div style="display:flex;gap:8px;">
            <input class="input" id="modal-note-input" maxlength="400" placeholder="寫下聽到這張作品的心情…" required />
            <button type="submit" class="btn btn-soft btn-sm">儲存</button>
          </div>
        </form>
      </div>
    </div>
  `;
  showOverlay(modalOverlay);

  document.getElementById('modal-fav-btn')?.addEventListener('click', () => {
    toggleFavMusic(work.id);
    const btn = document.getElementById('modal-fav-btn');
    const saved = state.favMusic.includes(work.id);
    btn.textContent = saved ? '★ 已收藏' : '☆ 收藏作品';
    btn.setAttribute('aria-pressed', String(saved));
  });
  document.getElementById('modal-share-btn')?.addEventListener('click', () => {
    copyText(`推薦盧廣仲作品《${work.title}》（${work.year}）\n${work.summary}\n相關連結：${work.officialUrl}`);
  });
  document.getElementById('modal-note-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('modal-note-input').value.trim();
    if (!val) return;
    state.notes.unshift({
      id: `n-${Date.now()}`,
      title: `《${work.title}》聽歌筆記`,
      body: val,
      relatedWorkId: work.id,
      updatedAt: todayStr()
    });
    saveState(state);
    document.getElementById('modal-note-input').value = '';
    showToast('已存入「個人收藏 → 我的筆記」');
  });
}

/* ---------- 彈窗：富士山行程預約（含月曆與費用試算） ---------- */
function openTourModal(tourId) {
  const tour = getTourById(tourId);
  if (!tour) return;

  const now = new Date();
  let viewYear = now.getFullYear();
  let viewMonth = now.getMonth();
  let selectedDate = todayStr();
  let people = 2;

  const renderModalContent = () => {
    const first = new Date(viewYear, viewMonth, 1);
    const startDow = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push('<span></span>');
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isPast = ds < todayStr();
      const sel = ds === selectedDate;
      cells.push(`<button type="button" class="cal-day ${sel ? 'selected' : ''}" data-pick-date="${ds}" ${isPast ? 'disabled' : ''}>${d}</button>`);
    }

    modalBody.innerHTML = `
      <div>
        <p class="eyebrow">${esc(tour.code)} · ${esc(tour.region)}</p>
        <h2 class="modal-title" id="modal-title">${esc(tour.title)}</h2>
        <div style="border-radius:14px;overflow:hidden;aspect-ratio:16/8;margin:10px 0 14px;border:1px solid var(--border);">
          <img src="${esc(tour.image)}" alt="${esc(tour.title)}" style="width:100%;height:100%;object-fit:cover;" />
        </div>
        <p style="margin:0 0 10px;font-size:14px;color:var(--ink-secondary);line-height:1.8;">${esc(tour.description)}</p>
        <div class="tour-specs">
          ${tour.stops.map((s) => `<span class="tag-chip">📍 ${esc(s)}</span>`).join('')}
        </div>

        <div class="calendar-box">
          <div class="cal-head">
            <button type="button" class="cal-nav-btn" id="cal-prev" aria-label="上個月">‹</button>
            <strong>${viewYear} 年 ${viewMonth + 1} 月</strong>
            <button type="button" class="cal-nav-btn" id="cal-next" aria-label="下個月">›</button>
          </div>
          <div class="cal-grid">
            ${['日', '一', '二', '三', '四', '五', '六'].map((d) => `<span class="cal-dow">${d}</span>`).join('')}
            ${cells.join('')}
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;border-top:1px solid var(--border);">
          <div>
            <small style="display:block;color:var(--ink-muted);">同行人數（每人 ${formatTWD(tour.price)}）</small>
            <div class="qty-control" style="margin-top:6px;">
              <button type="button" id="qty-minus" aria-label="減少人數">−</button>
              <strong style="min-width:22px;text-align:center;">${people}</strong>
              <button type="button" id="qty-plus" aria-label="增加人數">+</button>
            </div>
          </div>
          <div style="text-align:right;">
            <small style="display:block;color:var(--ink-muted);">已選日期：${esc(selectedDate)}</small>
            <strong style="font-family:var(--font-latin);font-size:1.75rem;color:var(--matcha-deep);">${formatTWD(tour.price * people)}</strong>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">
          <button type="button" class="btn btn-primary" id="btn-add-tour-cart">加入行程草稿</button>
          <a class="btn btn-outline" href="${esc(tour.mapUrl)}" target="_blank" rel="noopener noreferrer">在 Google 地圖開啟 ↗</a>
        </div>
      </div>
    `;

    document.getElementById('cal-prev')?.addEventListener('click', () => {
      viewMonth -= 1;
      if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
      renderModalContent();
    });
    document.getElementById('cal-next')?.addEventListener('click', () => {
      viewMonth += 1;
      if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
      renderModalContent();
    });
    modalBody.querySelectorAll('[data-pick-date]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedDate = b.dataset.pickDate;
        renderModalContent();
      });
    });
    document.getElementById('qty-minus')?.addEventListener('click', () => {
      people = Math.max(1, people - 1);
      renderModalContent();
    });
    document.getElementById('qty-plus')?.addEventListener('click', () => {
      people = Math.min(12, people + 1);
      renderModalContent();
    });
    document.getElementById('btn-add-tour-cart')?.addEventListener('click', () => {
      if (selectedDate < todayStr()) { showToast('請選擇今天或之後的日期'); return; }
      state.cart.push({
        id: `cart-${Date.now()}`,
        tourId: tour.id,
        title: tour.title,
        date: selectedDate,
        people,
        unitPrice: tour.price,
        duration: tour.duration
      });
      saveState(state);
      updateNavBadges();
      closeOverlay(modalOverlay);
      const ov = hasDateOverlap(state.cart);
      showToast(ov.length ? '已加入清單（提醒：有同日行程重疊）' : '已加入行程草稿');
      if (ui.route === 'travel' || ui.route === 'collection') renderRoute(ui.route, { keepScroll: true });
    });
  };

  renderModalContent();
  showOverlay(modalOverlay);
}

/* ---------- 彈窗：行程草稿快速管理 ---------- */
function openCartModal() {
  const overlaps = hasDateOverlap(state.cart);
  const total = state.cart.reduce((sum, i) => sum + i.unitPrice * i.people, 0);
  modalBody.innerHTML = `
    <p class="eyebrow">Booking Draft</p>
    <h2 class="modal-title" id="modal-title">行程草稿</h2>
    ${overlaps.length ? `<div class="overlap-warning">⚠️ 注意：${esc(overlaps.join('、'))} 有同日行程，請確認時間是否重疊。</div>` : ''}
    ${state.cart.length ? `
      <div style="display:grid;gap:10px;margin:14px 0;">
        ${state.cart.map((item) => `
          <div class="cart-item">
            <div>
              <strong>${esc(item.title)}</strong>
              <div style="font-size:12.5px;color:var(--ink-muted);">${esc(item.date)} · ${item.people} 人 · ${esc(item.duration)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <strong>${formatTWD(item.unitPrice * item.people)}</strong>
              <button type="button" class="btn btn-outline btn-sm" data-modal-rm-cart="${esc(item.id)}">移除</button>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid var(--border);margin-bottom:16px;">
        <span>預估總額</span>
        <strong style="font-family:var(--font-latin);font-size:1.65rem;color:var(--matcha-deep);">${formatTWD(total)}</strong>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <button type="button" class="btn btn-primary" id="modal-cart-inquiry">一起帶入歌迷交流詢問</button>
        <button type="button" class="btn btn-outline" id="modal-cart-copy">複製清單</button>
      </div>
    ` : `<div class="empty-state"><p>目前還沒有加入任何行程。</p></div>`}
  `;
  showOverlay(modalOverlay);

  modalBody.querySelectorAll('[data-modal-rm-cart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cart = state.cart.filter((i) => i.id !== btn.dataset.modalRmCart);
      saveState(state);
      updateNavBadges();
      openCartModal();
      if (ui.route === 'travel' || ui.route === 'collection') renderRoute(ui.route, { keepScroll: true });
    });
  });
  document.getElementById('modal-cart-copy')?.addEventListener('click', () => copyText(buildInquiryText(), '已複製行程清單'));
  document.getElementById('modal-cart-inquiry')?.addEventListener('click', () => {
    ui.inquiryDraftText = buildInquiryText();
    closeOverlay(modalOverlay);
    navigate('community');
  });
}

/* ---------- 彈窗：確認視窗 ---------- */
function openConfirmModal(title, message, onConfirm) {
  modalBody.innerHTML = `
    <p class="eyebrow">Confirmation</p>
    <h2 class="modal-title" id="modal-title">${esc(title)}</h2>
    <p style="color:var(--ink-secondary);margin:0 0 20px;">${esc(message)}</p>
    <div style="display:flex;gap:10px;justify-content:flex-end;">
      <button type="button" class="btn btn-outline btn-sm" id="cfm-cancel">取消</button>
      <button type="button" class="btn btn-primary btn-sm" id="cfm-ok">確認執行</button>
    </div>
  `;
  showOverlay(modalOverlay);
  document.getElementById('cfm-cancel')?.addEventListener('click', () => closeOverlay(modalOverlay));
  document.getElementById('cfm-ok')?.addEventListener('click', () => {
    closeOverlay(modalOverlay);
    onConfirm();
  });
}

/* ---------- 彈窗：PWA 安裝指引 ---------- */
async function triggerInstallFlow() {
  if (ui.deferredInstallPrompt) {
    ui.deferredInstallPrompt.prompt();
    const res = await ui.deferredInstallPrompt.userChoice;
    ui.deferredInstallPrompt = null;
    if (res && res.outcome === 'accepted') {
      showToast('已開始安裝「廣仲歌迷誌」至主畫面！');
    }
    return;
  }

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  modalBody.innerHTML = `
    <p class="eyebrow">Install as App · PWA</p>
    <h2 class="modal-title" id="modal-title">安裝「廣仲歌迷誌」至主畫面</h2>
    <p style="color:var(--ink-secondary);font-size:14.5px;line-height:1.8;">
      本網站支援完整 Progressive Web App (PWA)，安裝後可從手機主畫面一鍵開啟並離線瀏覽已快取頁面。
    </p>
    <div style="display:grid;gap:12px;margin:16px 0;">
      <div style="padding:14px;border-radius:12px;background:var(--bg);border:1px solid var(--border);${isIOS ? 'border-color:var(--matcha);' : ''}">
        <strong style="display:block;margin-bottom:4px;">iPhone / iPad（Safari）</strong>
        <ol style="margin:0;padding-left:18px;font-size:13.5px;color:var(--ink-secondary);line-height:1.75;">
          <li>使用 Safari 開啟正式網址（HTTPS）。</li>
          <li>點擊底部或上方工具列的「分享」圖示。</li>
          <li>向下捲動並選擇「加入主畫面」，再按右上角「新增」。</li>
        </ol>
      </div>
      <div style="padding:14px;border-radius:12px;background:var(--bg);border:1px solid var(--border);">
        <strong style="display:block;margin-bottom:4px;">Android（Chrome / Edge）與電腦</strong>
        <ol style="margin:0;padding-left:18px;font-size:13.5px;color:var(--ink-secondary);line-height:1.75;">
          <li>點選瀏覽器網址列右側的「安裝」圖示或選單中的「加到主畫面」。</li>
          <li>確認後即可在桌面或主畫面建立獨立 App 圖示。</li>
        </ol>
      </div>
    </div>
    <p style="font-size:12px;color:var(--ink-muted);margin:0;">
      ※ 提醒：安裝選項需視瀏覽器與系統版本而定；請使用正式 HTTPS 網址。
    </p>
  `;
  showOverlay(modalOverlay);
}

/* ---------- Overlay 控制 ---------- */
let overlayPreviousFocus = null;
function showOverlay(el) {
  if (!el) return;
  if (el.hidden) overlayPreviousFocus = document.activeElement;
  el.hidden = false;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    const focusTarget = el.querySelector('input, button:not([disabled]), a[href]');
    focusTarget?.focus();
  });
}

function closeOverlay(el) {
  if (!el || el.hidden) return;
  el.hidden = true;
  if (modalOverlay.hidden && searchOverlay.hidden) {
    document.body.style.overflow = '';
    if (overlayPreviousFocus?.isConnected) overlayPreviousFocus.focus();
    overlayPreviousFocus = null;
  }
}

/* ---------- 全域搜尋 ---------- */
function renderSearchResults(query) {
  const q = query.trim().toLowerCase();
  const hits = [];

  MUSIC_WORKS.forEach((w) => {
    const hay = `${w.title} ${w.englishTitle} ${w.category} ${w.summary} ${w.tracks.join(' ')} ${w.year}`.toLowerCase();
    if (!q || hay.includes(q)) {
      hits.push({
        kind: '音樂',
        title: w.title,
        subtitle: `${w.year} · ${w.category} · ${w.tracks.slice(0, 2).join('、')}`,
        onPick: () => openWorkModal(w.id)
      });
    }
  });

  FUJI_TOURS.forEach((t) => {
    const hay = `${t.title} ${t.region} ${t.highlights} ${t.description}`.toLowerCase();
    if (!q || hay.includes(q)) {
      hits.push({
        kind: '富士山行程',
        title: t.title,
        subtitle: `${t.duration} · ${formatTWD(t.price)}`,
        onPick: () => {
          ui.travelTab = 'fuji';
          navigate('travel');
          openTourModal(t.id);
        }
      });
    }
  });

  TAIWAN_SPOTS.forEach((s) => {
    const hay = `${s.title} ${s.region} ${s.relatedSong} ${s.description}`.toLowerCase();
    if (!q || hay.includes(q)) {
      hits.push({
        kind: '台灣散步',
        title: s.title,
        subtitle: `${s.region} · ${s.relatedSong}`,
        onPick: () => {
          ui.travelTab = 'taiwan';
          navigate('travel');
        }
      });
    }
  });

  if (q) {
    state.posts.forEach((p) => {
      const hay = `${p.author} ${p.tag} ${p.message}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          kind: '留言',
          title: `${p.author}（${p.tag}）`,
          subtitle: p.message,
          onPick: () => navigate('community')
        });
      }
    });
  }

  if (!hits.length) {
    searchResults.innerHTML = `<div style="padding:28px;text-align:center;color:var(--ink-muted);font-size:14px;">找不到與「${esc(query)}」相關的內容。</div>`;
    return;
  }

  searchResults.innerHTML = hits.slice(0, 14).map((h, i) => `
    <button type="button" class="search-item" data-hit-idx="${i}">
      <div style="min-width:0;">
        <strong>${esc(h.title)}</strong>
        <small style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(h.subtitle)}</small>
      </div>
      <span class="search-kind">${esc(h.kind)}</span>
    </button>
  `).join('');

  searchResults.querySelectorAll('[data-hit-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = hits[Number(btn.dataset.hitIdx)];
      closeOverlay(searchOverlay);
      if (item && item.onPick) item.onPick();
    });
  });
}

function openSearch() {
  showOverlay(searchOverlay);
  renderSearchResults(searchInput.value);
  window.setTimeout(() => searchInput.focus(), 40);
}

/* ---------- 收藏動作 ---------- */
function toggleFavMusic(id) {
  const idx = state.favMusic.indexOf(id);
  if (idx >= 0) {
    state.favMusic.splice(idx, 1);
    showToast('已從收藏移除');
  } else {
    state.favMusic.push(id);
    showToast('已加入個人收藏');
  }
  saveState(state);
  updateNavBadges();
  renderRoute(ui.route, { keepScroll: true });
}

function toggleFavTravel(id) {
  const idx = state.favTravel.indexOf(id);
  if (idx >= 0) {
    state.favTravel.splice(idx, 1);
    showToast('已取消旅遊收藏');
  } else {
    state.favTravel.push(id);
    showToast('已收藏至個人收藏');
  }
  saveState(state);
  updateNavBadges();
  renderRoute(ui.route, { keepScroll: true });
}

/* ---------- 全域事件代理 ---------- */
document.addEventListener('click', (e) => {
  const goBtn = e.target.closest('[data-go]');
  if (goBtn) {
    navigate(goBtn.dataset.go);
    return;
  }

  const closeOv = e.target.closest('[data-close-overlay]');
  if (closeOv) {
    closeOverlay(document.getElementById(closeOv.dataset.closeOverlay));
    return;
  }

  const act = e.target.closest('[data-action]');
  if (!act) return;
  const action = act.dataset.action;
  const id = act.dataset.id;

  if (action === 'reset-music') { ui.musicQuery = ''; ui.musicCategory = '全部'; renderMusic(); document.getElementById('music-query')?.focus(); }
  else if (action === 'toggle-fav-music') toggleFavMusic(id);
  else if (action === 'toggle-fav-travel') toggleFavTravel(id);
  else if (action === 'draw-record') drawRecord();
  else if (action === 'open-work') openWorkModal(id);
  else if (action === 'open-tour') openTourModal(id);
  else if (action === 'like-post') {
    const idx = state.likedPosts.indexOf(id);
    if (idx >= 0) state.likedPosts.splice(idx, 1);
    else state.likedPosts.push(id);
    saveState(state);
    renderCommunity();
  } else if (action === 'delete-post') {
    state.posts = state.posts.filter((p) => p.id !== id);
    saveState(state);
    showToast('已刪除你的留言');
    renderCommunity();
  } else if (action === 'copy-post') {
    const p = state.posts.find((x) => x.id === id);
    if (p) copyText(`「${p.message}」— ${p.author}（晨光與茶席）`);
  } else if (action === 'remove-cart') {
    state.cart = state.cart.filter((i) => i.id !== id);
    saveState(state);
    updateNavBadges();
    showToast('已移除行程');
    renderCollection();
  } else if (action === 'delete-note') {
    state.notes = state.notes.filter((n) => n.id !== id);
    saveState(state);
    showToast('已刪除筆記');
    renderCollection();
  }
});

/* ---------- 頂部列與捷徑 ---------- */
document.getElementById('btn-open-search')?.addEventListener('click', openSearch);
document.getElementById('btn-close-search')?.addEventListener('click', () => closeOverlay(searchOverlay));
document.getElementById('btn-close-modal')?.addEventListener('click', () => closeOverlay(modalOverlay));
document.getElementById('btn-install-header')?.addEventListener('click', triggerInstallFlow);

document.getElementById('btn-toggle-theme')?.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  setThemePref(next);
  showToast(next === 'dark' ? '已切換至「墨苔夜」深色模式' : '已切換至「米白和紙」淺色模式');
});

searchInput?.addEventListener('input', (e) => renderSearchResults(e.target.value));
document.getElementById('search-quick-tags')?.addEventListener('click', (e) => {
  const tag = e.target.closest('[data-search-tag]')?.dataset.searchTag;
  if (!tag) return;
  searchInput.value = tag;
  renderSearchResults(tag);
});

const scrollTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
document.getElementById('btn-footer-backtop')?.addEventListener('click', scrollTop);
document.getElementById('fab-top')?.addEventListener('click', scrollTop);

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById('reading-progress')?.style.setProperty('--reading-fill', `${max > 0 ? Math.min(100, y / max * 100) : 0}%`);
  document.getElementById('site-header')?.classList.toggle('scrolled', y > 24);
  const fab = document.getElementById('fab-top');
  if (fab) fab.hidden = y < 380 || document.querySelector('.site-footer').getBoundingClientRect().top < window.innerHeight;
}, { passive: true });

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearch();
  } else if (e.key === 'Tab' && (!searchOverlay.hidden || !modalOverlay.hidden)) {
    const active = !modalOverlay.hidden ? modalOverlay : searchOverlay;
    const focusables = [...active.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])')].filter(el=>el.getClientRects().length);
    const first = focusables[0], last = focusables[focusables.length-1];
    if (first && e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (last && !e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  } else if (e.key === 'Escape') {
    closeOverlay(searchOverlay);
    closeOverlay(modalOverlay);
  }
});

window.addEventListener('hashchange', () => {
  closeOverlay(searchOverlay);
  closeOverlay(modalOverlay);
  renderRoute(getRouteFromHash());
});
document.querySelector('.skip-link')?.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('main-content')?.focus(); });

/* 系統深色偏好動態監聽 */
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getThemePref() === 'auto') setThemePref('auto');
  });
}

/* PWA 安裝事件與 Service Worker 註冊 */
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  ui.deferredInstallPrompt = e;
});

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

/* 圖片網路失敗時重新請求一次，再以清楚的文字替代。 */
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (!img.dataset.retried) {
    img.dataset.retried = '1';
    const url = new URL(img.src, location.href);
    url.searchParams.set('retry', '2');
    img.src = url.href;
  } else {
    const fallback = document.createElement('div');
    fallback.className = 'image-fallback';
    fallback.textContent = img.alt || '圖片暫時無法載入';
    img.replaceWith(fallback);
  }
}, true);

/* 啟動應用程式 */
setThemePref(getThemePref());
renderRoute(getRouteFromHash());
