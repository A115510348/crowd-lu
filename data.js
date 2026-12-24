/* 晨光與茶席｜盧廣仲 Crowd Lu 非官方歌迷誌 - 靜態資料庫（零付費 API） */

const SITE_INFO = {
  artistName: '盧廣仲',
  englishName: 'Crowd Lu',
  nickname: '小隊長',
  birth: '1985 年 7 月 15 日・臺南仁德',
  education: '聖約翰科技大學企業管理系碩士',
  achievement: '金曲、金馬、金鐘「三金大滿貫」',
  signatures: '黑框眼鏡、短褲、木吉他與早餐',
  newYearEvent: {
    title: '2027 新年倒數',
    subtitle: '一起為新的一年倒數！演出與跨年活動資訊，請以各地官方公告為準。',
    targetISO: '2027-01-01T00:00:00+08:00',
    sourceUrl: 'https://www.gov.taipei/News_Content.aspx?n=F0DDAF49B89E9413&s=B5481A3819A29230',
    location: '臺北市民廣場'
  },
  campusEvent: {
    badge: '課堂活動示範 · 非實際活動公告',
    title: '早餐見面會暨簽唱會',
    dateLabel: '2026 年 12 月 07 日',
    timeLabel: '09:00 — 12:00',
    place: '實踐大學高雄校區 資通系',
    address: '845 高雄市內門區大學路 200 號',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=%E5%AF%A6%E8%B8%90%E5%A4%A7%E5%AD%B8%E9%AB%98%E9%9B%84%E6%A0%A1%E5%8D%80%E8%B3%87%E8%A8%8A%E7%A7%91%E6%8A%80%E8%88%87%E9%80%9A%E8%A8%8A%E5%AD%B8%E7%B3%BB'
  },
  maintainer: {
    name: '林仕斌（a115510348）',
    role: '非官方歌迷站長・原站創作者',
    location: '845 高雄市內門區大學路 200 號',
    threadsUrl: 'https://www.threads.com/@linshibinyyds?invite=0',
    threadsHandle: '@linshibinyyds',
    lineUrl: 'https://line.me/ti/p/Sp3Qz4Thzz',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=%E5%AF%A6%E8%B8%90%E5%A4%A7%E5%AD%B8%E9%AB%98%E9%9B%84%E6%A0%A1%E5%8D%80%E8%B3%87%E8%A8%8A%E7%A7%91%E6%8A%80%E8%88%87%E9%80%9A%E8%A8%8A%E5%AD%B8%E7%B3%BB'
  }
};

const TIMELINE = [
  {
    year: '2008',
    title: '《100種生活》',
    desc: '發行首張個人錄音室專輯，把早餐、校園與日常觀察寫成溫暖旋律。',
    workId: 'life-100',
    url: 'https://www.team-ear.com/release_detail.php?id=95'
  },
  {
    year: '2009',
    title: '第 20 屆金曲獎',
    desc: '以〈100種生活〉與首張專輯榮獲「最佳新人」及「最佳作曲人」兩項肯定。',
    workId: 'life-100',
    url: 'https://tcmb.culture.tw/zh-tw/detail?id=507560&indexCode=Culture_Object'
  },
  {
    year: '2018',
    title: '《魚仔》與花甲',
    desc: '以〈魚仔〉獲金曲獎年度歌曲及最佳作曲肯定，並以《花甲男孩轉大人》獲金鐘獎男主角與新人獎。',
    workId: 'he-r',
    url: 'https://www.team-ear.com/release_detail.php?id=1108'
  },
  {
    year: '2020',
    title: '影視音樂里程碑',
    desc: '〈刻在我心底的名字〉榮獲第 57 屆金馬獎最佳原創電影歌曲，達成三金大滿貫。',
    workId: 'engraved',
    url: 'https://www.cna.com.tw/news/firstnews/202011210239.aspx'
  },
  {
    year: '2025',
    title: '《HeartBreakFast 傷心早餐店》',
    desc: '首張全情歌翻唱專輯，放下吉他專注純粹人聲，在清晨與深夜之間開啟嶄新篇章。',
    workId: 'heartbreakfast',
    url: 'https://www.team-ear.com/release_detail.php?id=3810'
  }
];

const MORNING_QUOTES = [
  {
    id: 'q1',
    text: '只要吃一頓好吃的早餐，再加二十分鐘的午睡，就是很幸福的一天。',
    mood: '晨光日常',
    breakfast: '蛋餅配溫無糖豆漿'
  },
  {
    id: 'q2',
    text: '生活也許偶爾多雲偶陣晴，但把今天的步伐走好，本身就是一件很帥的事。',
    mood: '溫柔鼓勵',
    breakfast: '厚片奶油吐司與手沖熱紅茶'
  },
  {
    id: 'q3',
    text: '有些旋律不需要複雜的編曲，只要安靜地彈起，就能把想念的人帶回身邊。',
    mood: '民謠時刻',
    breakfast: '飯糰加一杯熱抹茶拿鐵'
  },
  {
    id: 'q4',
    text: '不管走到多遠的城市，記得留一段空白給傍晚的風與耳機裡的那首歌。',
    mood: '旅途散步',
    breakfast: '日式三角飯糰與焙茶'
  },
  {
    id: 'q5',
    text: '對我來說，唱歌像是一種祝福——希望這首歌能陪你度過今晚或下一個早晨。',
    mood: '祝福系歌迷筆記',
    breakfast: '法式吐司配溫熱牛奶'
  }
];

/* 音樂作品資料庫 */
const MUSIC_WORKS = [
  {
    id: 'heartbreakfast',
    title: 'HeartBreakFast 傷心早餐店',
    englishTitle: 'HeartBreakFast',
    year: 2025,
    category: '翻唱專輯',
    featured: true,
    cover: './assets/images/record-heartbreakfast.png',
    coverSource: "https://www.cdwarehouse.com.hk/products/%E7%9B%A7%E5%BB%A3%E4%BB%B2-crowd-lu-%E5%82%B7%E5%BF%83%E6%97%A9%E9%A4%90%E5%BA%97-cd",
    coverCredit: "CD Warehouse",
    coverKind: '作品封面',
    label: '添翼創越工作室',
    awards: ['2025 全情歌翻唱企劃'],
    summary: '放下熟悉的木吉他，以純粹人聲重新演繹十首華語樂壇情歌遺珠。彷彿在清晨起霧的早餐店窗邊，靜靜聽完一段微酸卻溫熱的故事。',
    tracks: ['一夜一夜一夜','以後','輕輕對你說','我只怪我自己','lost you twice','太陽與地球','愚人節快樂','死在你的胸懷','一個人睡著','不要在一起'],
    officialUrl: 'https://www.team-ear.com/release_detail.php?id=3810',
    mood: '霧光・醇厚人聲'
  },
  {
    id: 'healism',
    title: '勵志論',
    englishTitle: 'Healism',
    year: 2021,
    category: '錄音室專輯',
    featured: false,
    cover: './assets/images/record-healism.jpg',
    coverSource: "https://www.ddd.pizza/work/healism",
    coverCredit: "設計團隊 DDD",
    coverKind: '作品封面',
    label: '添翼創越工作室',
    awards: ['Hit Fm 2021 年度十大專輯'],
    summary: '第六張創作專輯，融合節奏感、都會微醺與自我對話。在後疫情時代裡，用幽默又誠懇的語氣提醒大家溫柔照顧自己。',
    tracks: ['Intro','勵志論','自我的介紹','雨時多雲偶陣晴','狂迪','像你','肌肉的記憶','輕輕','冒煙的燈泡','明年','英雄'],
    officialUrl: 'https://www.team-ear.com/news_detail.php?id=3036',
    mood: '舒緩・節奏療癒'
  },
  {
    id: 'engraved',
    title: '刻在我心底的名字',
    englishTitle: 'Your Name Engraved Herein',
    year: 2020,
    category: '影視配樂',
    featured: true,
    cover: './assets/images/record-engraved.png',
    coverSource: "https://tidal.com/album/154134665",
    coverCredit: "TIDAL",
    coverKind: '作品封面',
    label: '電影主題曲',
    awards: ['第 57 屆金馬獎最佳原創電影歌曲', '第 32 屆金曲獎年度歌曲獎'],
    summary: '電影《刻在你心底的名字》主題曲，描寫青春時期的感情、勇敢與遺憾。細膩而充滿空間感的演唱，成為無數人深夜循環播放的經典記憶。',
    tracks: ['刻在我心底的名字 (Original Version)'],
    officialUrl: 'https://www.cna.com.tw/news/firstnews/202011210239.aspx',
    mood: '靜謐・青春電影感'
  },
  {
    id: 'fraction',
    title: '幾分之幾',
    englishTitle: 'You Complete Me',
    year: 2018,
    category: '影視配樂',
    featured: false,
    cover: './assets/images/record-fraction.png',
    coverSource: "https://www.hitoradio.com/newweb/16606album",
    coverCredit: "Hit Fm",
    coverKind: '作品封面',
    label: '電影《花甲大人轉男孩》主題曲',
    awards: ['2018 電影主題曲'],
    summary: '這首歌寫的是相遇、想念和陪伴，特別適合在安靜的時候戴上耳機聆聽，感受那份剛好的溫暖。',
    tracks: ['幾分之幾','明仔載（正式版）','你是我的水'],
    officialUrl: 'https://www.team-ear.com/release_detail.php?id=1316',
    mood: '暖陽・陪伴民謠'
  },
  {
    id: 'he-r',
    title: '魚仔',
    englishTitle: 'He-R',
    year: 2017,
    category: '代表單曲',
    featured: true,
    cover: './assets/images/record-he-r.png',
    coverSource: "https://www.shazam.com/song/1238558518/he-r",
    coverCredit: "Shazam",
    coverKind: '作品封面',
    label: '《花甲男孩轉大人》片頭曲',
    awards: ['第 29 屆金曲獎年度歌曲獎', '最佳作曲人獎'],
    summary: '以臺語與華語交織出思念家鄉與爺爺奶奶的純粹情感，彷彿騎著單車吹過晚風，輕聲哼給遠方的思念。',
    tracks: ['魚仔','明仔載'],
    officialUrl: 'https://www.team-ear.com/release_detail.php?id=1108',
    mood: '河風・臺語思念'
  },
  {
    id: 'what-a-folk',
    title: 'What a Folk !!!!!!',
    englishTitle: 'What a Folk !!!!!!',
    year: 2016,
    category: '錄音室專輯',
    featured: false,
    cover: './assets/images/record-what-a-folk.png',
    coverSource: "https://music.apple.com/cn/album/what-a-folk/1601673677",
    coverCredit: "Apple Music",
    coverKind: '作品封面',
    label: '添翼創越工作室',
    awards: ['第五張個人創作專輯'],
    summary: '卸下複雜包袱、回歸木吉他原點之作。以原音三重奏為基礎，唱出〈手機仔〉與〈一定要相信自己〉的溫厚力量。',
    tracks: ['Happy Chakra','一坪半','手機仔（一）','夏天的歌','月光備忘錄','今天睡在這裡','善良的眼鏡','手機仔（二）','結婚鑽戒','星座愛情故事之巨蟹座可不可以繼續說愛','一定要相信自己'],
    officialUrl: 'https://www.team-ear.com/release_onLineShop.php?id=313',
    mood: '原木・公路民謠'
  },
  {
    id: 'morning-beauty',
    title: '早安，晨之美！',
    englishTitle: 'Good Morning, Beauty!',
    year: 2007,
    category: '代表單曲',
    featured: false,
    cover: './assets/images/record-morning-beauty.png',
    coverSource: "https://music.apple.com/tw/album/%E6%97%A9%E5%AE%89-%E6%99%A8%E4%B9%8B%E7%BE%8E-single/820804036",
    coverCredit: "Apple Music",
    coverKind: '作品封面',
    label: '添翼創越工作室',
    awards: ['早餐文化代表名曲'],
    summary: '以「早餐」為題材、節奏輕快朗朗上口，是盧廣仲最具代表性的簽名歌曲之一，提醒大家每天都要吃早餐喔！',
    tracks: ['早安，晨之美！','Boring','卡拉，晨之美！'],
    officialUrl: 'https://www.team-ear.com/release_detail.php?id=255',
    mood: '朝氣・輕快木吉他'
  },
  {
    id: 'life-100',
    title: '100種生活',
    englishTitle: '100 Ways of Living',
    year: 2008,
    category: '錄音室專輯',
    featured: true,
    cover: './assets/images/record-life-100.png',
    coverSource: "https://www.eslite.com/product/1004262811770059?srsltid=AfmBOoqtzLw9zCn1Mo07aEzZ2B28hraoUfg9yYT2tro_a9-chLjRFqBZ",
    coverCredit: "誠品線上",
    coverKind: '作品封面',
    label: '添翼創越工作室',
    awards: ['第 20 屆金曲獎最佳新人', '最佳作曲人獎'],
    summary: '發行首張個人專輯，將生活觀察、大學宿舍與淡水陽光寫進歌裡，真誠直率的旋律至今依然清澈動人。',
    tracks: ['早安，晨之美！','¿Qué te pasa? 你在幹嘛？','100種生活','PAZ','好想要揮霍','別殺我','Boring','我愛你','無敵鐵金剛','校園美女2008','寂寞考','破氣球 (When I fall in love...)'],
    officialUrl: 'https://www.team-ear.com/release_detail.php?id=95',
    mood: '陽光・清新初心'
  },
  {
    id: 'adult-live',
    title: '11 週年大人中演唱會',
    englishTitle: 'Crowd Lu 11th Anniversary Live',
    year: 2019,
    category: '精選現場',
    featured: false,
    cover: './assets/images/record-adult-live.jpg',
    coverSource: "https://www.gq.com.tw/entertainment/content-37495",
    coverCredit: "GQ Taiwan",
    coverKind: '演唱會宣傳海報',
    label: '台北小巨蛋現場紀實',
    awards: ['台北小巨蛋三場演出'],
    summary: '2019 年於台北小巨蛋連續舉辦三場演出，共同擔任音樂總監。在我們長大的路上，總有一首歌記得你曾經的單純與勇氣。',
    tracks: ['大人中（Live）'],
    officialUrl: 'https://www.team-ear.com/news_detail.php?id=2160',
    mood: '溫厚・現場大合唱'
  }
];

/* 延續原站 index2.html 的富士山四季風景特輯 */
const FUJI_SEASONS = [
  {
    id: 'spring',
    label: '春',
    title: '櫻花與湖景',
    months: '3 月下旬 — 4 月中旬',
    note: '粉白染井吉野櫻垂映河口湖面，清晨薄霧散去後，雪頂富士山倒影最為靜謐。',
    image: './assets/images/fuji-spring.jpg',
    credit: '本站訂製日系膠片示意圖'
  },
  {
    id: 'summer',
    label: '夏',
    title: '夏日山景',
    months: '6 月 — 8 月',
    note: '新倉山五重塔周邊轉為濃郁抹茶綠意，藍白雲層間可見立體深邃的夏日稜線。',
    image: './assets/images/fuji-summer.jpg',
    credit: '攝影：Pete Stewart · CC BY-SA 2.0（原站標示，來源待核對）'
  },
  {
    id: 'autumn',
    label: '秋',
    title: '紅葉映山',
    months: '10 月下旬 — 11 月下旬',
    note: '河口湖紅葉迴廊染上暖陶與琥珀色，微涼秋風裡的湖畔散步最適合配上一首民謠。',
    image: './assets/images/fuji-autumn.jpg',
    credit: '攝影：Alpsdake · CC BY-SA 4.0（原站標示，來源待核對）'
  },
  {
    id: 'winter',
    label: '冬',
    title: '湖畔雪山',
    months: '12 月 — 2 月',
    note: '空氣通透的冬日早晨，本棲湖宛如靜止的鏡面，展現最純粹的留白與侘寂美感。',
    image: './assets/images/fuji-winter.jpg',
    credit: '攝影：Alpsdake · CC BY-SA 4.0（原站標示，來源待核對）'
  }
];

/* 延續原站富士山三大精選行程 */
const FUJI_TOURS = [
  {
    id: 'fuji-01',
    code: 'MOUNT FUJI · 01',
    title: '河口湖櫻花賞景之旅',
    region: '日本山梨・河口湖',
    duration: '4 小時',
    season: '春季櫻花',
    highlights: '湖畔散步、山景倒影',
    guide: '富士山旅遊團隊（示範行程）',
    originalPrice: 1600,
    price: 1200,
    image: './assets/images/tour-kawaguchiko.jpg',
    description: '沿著河口湖畔緩慢散步，在晨光柔和的時段欣賞湖面、富士山與春日櫻花交織的景色，留出充裕的拍照與喝茶時間。',
    stops: ['河口湖北岸散步道', '長崎公園倒影點', '湖畔木質茶屋休憩'],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Lake+Kawaguchiko+Mount+Fuji',
    credit: '河口湖春季景觀示意'
  },
  {
    id: 'fuji-02',
    code: 'MOUNT FUJI · 02',
    title: '新倉山五重塔櫻花之旅',
    region: '日本山梨・富士吉田',
    duration: '8 小時',
    season: '春季櫻花',
    highlights: '五重塔、展望台',
    guide: '富士山旅遊團隊（示範行程）',
    originalPrice: 3200,
    price: 1600,
    image: './assets/images/tour-pagoda.jpg',
    description: '沿著新倉山步道緩步登高，從經典展望台眺望五重塔、山麓街景與富士山稜線，午後順遊下吉田老街咖啡館。',
    stops: ['新倉富士淺間神社', '五重塔 398 階展望台', '本町二丁目街景散步'],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Chureito+Pagoda+Fujiyoshida',
    credit: '原站素材（風景示意，授權待確認）'
  },
  {
    id: 'fuji-03',
    code: 'MOUNT FUJI · 03',
    title: '富士山櫻花秘境之旅',
    region: '日本山梨・本棲湖與精進湖',
    duration: '8 小時',
    season: '四季花景',
    highlights: '湖泊、自然景觀',
    guide: '富士山旅遊團隊（示範行程）',
    originalPrice: 3200,
    price: 1600,
    image: './assets/images/fuji-winter.jpg',
    description: '避開擁擠觀光路線，走進富士五湖周邊較為寧靜的湖岸與林間秘境，感受隨四季更迭變換的山色與水光。',
    stops: ['本棲湖中倉山眺望點', '精進湖靜謐湖畔', '西湖療癒之里根場'],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Lake+Motosu+Mount+Fuji',
    credit: '湖畔景觀示意'
  }
];

/* 新增：盧廣仲台灣音樂散步路線 */
const TAIWAN_SPOTS = [
  {
    id: 'tw-tainan',
    code: 'TAIWAN WALK · 01',
    title: '臺南仁德・故鄉早安散步',
    region: '臺南市仁德區・中西區',
    tag: '故鄉靈感',
    bestTime: '清晨 07:00 — 10:30',
    relatedSong: '〈早安，晨之美！〉〈魚仔〉',
    image: './assets/images/spot-tainan.jpg',
    description: '盧廣仲的起點城市。從早起吃一碗溫熱早餐、穿梭陽光灑落的老宅巷弄，體會歌曲裡直率又溫暖的南方步調。',
    tips: '建議搭配輕快的木吉他歌單步行探索老街巷弄。',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=%E8%87%BA%E5%8D%97%E5%B8%82%E4%BB%81%E5%BE%B7%E5%8D%80'
  },
  {
    id: 'tw-tamsui',
    code: 'TAIWAN WALK · 02',
    title: '淡水河岸・青春與觀音山',
    region: '新北市淡水區',
    tag: '青春記憶',
    bestTime: '午後 15:30 — 18:00',
    relatedSong: '〈100種生活〉〈好想要揮霍〉',
    image: './assets/images/spot-tamsui.jpg',
    description: '見證大學求學與寫下第一首歌的山河風景。沿著金色水岸往河口方向慢走，等夕陽緩緩落進淡水河裡。',
    tips: '秋冬河風較涼，建議備上薄外套並停留至黃昏藍調時刻。',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=%E6%B7%A1%E6%B0%B4%E6%B2%B3%E5%B2%B8%E8%A7%80%E9%9F%B3%E5%B1%B1'
  },
  {
    id: 'tw-taipei',
    code: 'TAIWAN WALK · 03',
    title: '臺北現場地標・北流與小巨蛋',
    region: '臺北市南港區・松山區',
    tag: '現場演出',
    bestTime: '傍晚與演出日',
    relatedSong: '〈大人中〉〈太陽與地球〉',
    image: './assets/images/hero-morning.jpg',
    description: '從萬人合唱的臺北小巨蛋到沉浸式劇場氛圍的臺北流行音樂中心，串起無數歌迷的搶票記憶與感動夜空。',
    tips: '演出日周邊人潮眾多，建議提早搭乘捷運前往並預留吃晚餐時間。',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=%E8%87%BA%E5%8C%97%E6%B5%81%E8%A1%8C%E9%9F%B3%E6%A8%82%E4%B8%AD%E5%BF%83'
  },
  {
    id: 'tw-kaohsiung',
    code: 'TAIWAN WALK · 04',
    title: '高雄內門・歌迷站長交流據點',
    region: '高雄市內門區',
    tag: '原站連結',
    bestTime: '日間參訪',
    relatedSong: '原站「早餐見面會暨簽唱會」紀錄地點',
    image: './assets/images/album-breakfast.jpg',
    description: '延續原站 contact.html 紀錄的校園地標（實踐大學高雄校區資通系），作為本非官方歌迷站的紀念與交流座標。',
    tips: '實際校園活動與開放時間請依校方公告為準。',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=%E5%AF%A6%E8%B8%90%E5%A4%A7%E5%AD%B8%E9%AB%98%E9%9B%84%E6%A0%A1%E5%8D%80%E8%B3%87%E8%A8%8A%E7%A7%91%E6%8A%80%E8%88%87%E9%80%9A%E8%A8%8A%E5%AD%B8%E7%B3%BB'
  }
];

/* 本週歌迷投票（本機儲存互動） */
const WEEKLY_POLL = {
  id: 'morning-song-poll-2026',
  question: '清晨吃早餐的時候，你最想配著哪一首歌開場？',
  options: [
    { id: 'opt-morning', label: '〈早安，晨之美！〉— 元氣滿點吃蛋餅', baseVotes: 42 },
    { id: 'opt-fraction', label: '〈幾分之幾〉— 溫柔安靜喝杯茶', baseVotes: 29 },
    { id: 'opt-breakfast', label: '〈一夜一夜一夜〉— 微醺霧光晨讀', baseVotes: 18 },
    { id: 'opt-heer', label: '〈魚仔〉— 想念家鄉的慢慢走', baseVotes: 24 }
  ]
};

/* 歌迷交流牆初始精選留言（展示用，使用者可自由新增/按讚/刪除） */
const INITIAL_POSTS = [
  {
    id: 'p-seed-1',
    author: '抹茶吐司派',
    tag: '音樂感想',
    mood: '☕',
    message: '最近早晨特別喜歡單曲循環《傷心早餐店》，放下吉他後的聲線好有畫面感，配上一杯熱紅茶剛剛好。',
    date: '2026-12-20',
    likes: 18,
    isMine: false
  },
  {
    id: 'p-seed-2',
    author: '淡水夕陽散步者',
    tag: '旅途分享',
    mood: '🌿',
    message: '上個月帶耳機走完淡水河岸，夕陽掉進水裡的時候剛好播到〈魚仔〉，真的會瞬間覺得心裡很平靜。',
    date: '2026-12-16',
    likes: 24,
    isMine: false
  },
  {
    id: 'p-seed-3',
    author: '準備跨年的小隊員',
    tag: '演唱會回憶',
    mood: '🎸',
    message: '好期待 2027 新年！想用自己喜歡的歌單迎接新的一年。',
    date: '2026-12-22',
    likes: 31,
    isMine: false
  },
  {
    id: 'p-seed-4',
    author: '阿仲的早餐學徒',
    tag: '早餐打卡',
    mood: '🍳',
    message: '今天早上有乖乖吃早餐：蘿蔔糕加蛋配無糖豆漿！希望大家都過一個清爽的早晨。',
    date: '2026-12-23',
    likes: 15,
    isMine: false
  }
];
