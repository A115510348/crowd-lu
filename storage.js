/* 本機狀態儲存管理（localStorage，無須伺服器或付費 API） */

const STORAGE_KEY = 'crowdlu_fan_archive_state_v1';
const THEME_KEY = 'crowdlu_theme_v1';

const defaultState = () => ({
  favMusic: [],
  favTravel: [],
  favQuotes: [],
  cart: [], // { id, tourId, title, date, people, unitPrice, duration }
  posts: INITIAL_POSTS.map((p) => ({ ...p })),
  likedPosts: [],
  pollVote: null,
  notes: [
    {
      id: 'n-welcome',
      title: '清晨的第一張歌單',
      body: '整理給自己的晨間散步清單：早安，晨之美！ → 幾分之幾 → 魚仔 → 太陽與地球。',
      relatedWorkId: 'life-100',
      updatedAt: '2026-12-23'
    }
  ]
});

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/* 匯入與讀取統一驗證：只保留合法資料型態，避免壞檔造成頁面無法載入。 */
function normalizeState(src) {
  const base = defaultState();
  const array = (key) => Array.isArray(src[key]) ? src[key].slice(0, 500) : base[key];
  const string = (v, n=100) => typeof v === 'string' ? v.slice(0,n) : '';
  const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : '';
  const ids = (key, known) => [...new Set(array(key).filter(v => known.includes(v)))];
  const works = MUSIC_WORKS.map(x=>x.id);
  const travel = [...FUJI_TOURS,...TAIWAN_SPOTS].map(x=>x.id);
  const posts = array('posts').filter(x=>x && typeof x === 'object' && typeof x.id === 'string' && typeof x.author === 'string' && typeof x.message === 'string').map(x=>({
    id:string(x.id), author:string(x.author,24), message:string(x.message,280),
    tag:string(x.tag,30), mood:string(x.mood,10), date:date(x.date),
    likes:Number.isFinite(x.likes) ? Math.max(0,Math.min(999999,Math.floor(x.likes))) : 0, isMine:x.isMine===true
  }));
  const notes = array('notes').filter(x=>x && typeof x === 'object' && typeof x.id === 'string' && typeof x.title === 'string' && typeof x.body === 'string').map(x=>({
    id:string(x.id), title:string(x.title,100), body:string(x.body,400), relatedWorkId:works.includes(x.relatedWorkId)?x.relatedWorkId:null, updatedAt:date(x.updatedAt)
  }));
  const cart = array('cart').flatMap(x=>{
    if (!x || typeof x.id !== 'string' || !date(x.date) || !Number.isInteger(x.people) || x.people<1 || x.people>12) return [];
    const tour=FUJI_TOURS.find(t=>t.id===x.tourId);
    return tour ? [{id:string(x.id),tourId:tour.id,title:tour.title,date:x.date,people:x.people,unitPrice:tour.price,duration:tour.duration}] : [];
  });
  return {favMusic:ids('favMusic',works),favTravel:ids('favTravel',travel),favQuotes:ids('favQuotes',MORNING_QUOTES.map(x=>x.id)),cart,posts,likedPosts:ids('likedPosts',posts.map(x=>x.id)),pollVote:WEEKLY_POLL.options.some(x=>x.id===src.pollVote)?src.pollVote:null,notes};
}

function loadState() {
  let raw; try { raw = localStorage.getItem(STORAGE_KEY); } catch {}
  const parsed = safeParse(raw);
  if (!parsed || typeof parsed !== 'object') {
    const fresh = defaultState();
    saveState(fresh);
    return fresh;
  }
  return normalizeState(parsed);
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略隱私模式或配額限制錯誤
  }
}

function resetState() {
  const fresh = defaultState();
  saveState(fresh);
  return fresh;
}

function getThemePref() {
  let val; try { val = localStorage.getItem(THEME_KEY); } catch {}
  return val === 'light' || val === 'dark' || val === 'auto' ? val : 'auto';
}

function setThemePref(pref) {
  if (!['auto', 'light', 'dark'].includes(pref)) pref = 'auto';
  try { localStorage.setItem(THEME_KEY, pref); } catch {}
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = pref === 'auto' ? (prefersDark ? 'dark' : 'light') : pref;
  document.documentElement.setAttribute('data-theme', resolved);
  const meta = document.getElementById('meta-theme-color');
  if (meta) {
    meta.setAttribute('content', resolved === 'dark' ? '#151A16' : '#F6F3EC');
  }
  return resolved;
}

function exportBackup(state) {
  const payload = {
    app: '晨光與茶席｜盧廣仲非官方歌迷誌',
    version: 1,
    exportedAt: new Date().toISOString(),
    themePref: getThemePref(),
    data: state
  };
  return JSON.stringify(payload, null, 2);
}

function importBackup(jsonText) {
  const parsed = safeParse(jsonText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('備份檔案格式無效');
  }
  const src = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!Object.keys(defaultState()).some(k => Object.hasOwn(src,k))) throw new Error('找不到有效的收藏資料');
  const next = normalizeState(src);
  saveState(next);
  if (parsed.themePref) setThemePref(parsed.themePref);
  return next;
}
