/* ==========================================================================
   馬偕醫學大學「伯利恆十字架 3D 聖誕互動島」結構化資料庫
   MMU Bethlehem Cross 3D Interactive Christmas Island Data (Schema v1.0)
   ========================================================================== */
window.XMAS_DATA = {
  schemaVersion: '1.0-christmas',
  config: {
    /**
     * 【Google Apps Script 後台串接網址設定】
     * 1. 請依照 README.md 步驟部署 apps-script/Code.gs 為網路應用程式 (Web App)。
     * 2. 將取得的 https://script.google.com/macros/s/.../exec 網址貼入下方引號內。
     * 3. 若維持空字串 ""，網站將自動以「本機展示模式 (localStorage)」運行，方便直接雙擊 index.html 測試。
     */
    appsScriptUrl: 'https://script.google.com/macros/s/AKfycbyeG-MOu8s6K3lM32FN9P23rJkXANdmzR-wSdtHEVrm9FzWvQ0E5e0fbmklppQ0skse/exec',
    gridStep: 26,
    cooldownMs: 3000,
    pollIntervalMs: 45000,
    storageKeys: {
      visitedIslands: 'mmu_xmas_visited_islands_v1',
      localStats: 'mmu_xmas_local_stats_v1',
      celebrated: 'mmu_xmas_celebrated_12_v1'
    }
  },

  meta: {
    schoolName: '馬偕醫學大學',
    projectName: '伯利恆十字架 3D 聖誕互動島',
    motto: '寧願燒盡，不願銹壞｜哪裡有需要，就往哪裡去',
    officialUrl: 'https://www.mmu.edu.tw/'
  },

  blessings: [
    { id: 'B01', icon: '🎄', text: '平安喜樂，聖誕蒙恩', theme: '經典聖誕問候' },
    { id: 'B02', icon: '🌟', text: '願伯利恆之星照亮前程', theme: '星夜與馬槽主題' },
    { id: 'B03', icon: '🔥', text: '承襲馬偕精神，愛與光永不熄滅', theme: '馬偕焚而不燬精神' },
    { id: 'B04', icon: '🕊️', text: '感謝師長／同仁一整年的辛勞與守護', theme: '感恩教職員與行政同仁' },
    { id: 'B05', icon: '📖', text: '願學業與研究滿載智慧與祝福', theme: '學業與研究祝福' },
    { id: 'B06', icon: '❤️', text: '把愛傳出去，暖心同行每一步', theme: '醫療服務與校園同行' }
  ],

  islands: [
    {
      id: 'island-01',
      number: 1,
      excelCell: 'E7',
      gx: 0,
      gz: 0,
      radius: 12.2,
      color: '#f5c451',
      isCenter: true,
      isCollege: false,
      short: '核心島・耶穌降生馬槽',
      name: '01 號中心島｜伯利恆馬槽＆校務中樞',
      summary: '位於十字架縱橫交會正中央，中心為耶穌降生簡陋馬槽與伯利恆之星光柱，周圍拱衛董事會、校牧室與校長室。',
      buildings: [
        {
          id: 'office-board',
          sign: '董事會',
          name: '董事會',
          who: '第一階單位 · 校務願景與永續掌舵',
          style: 'sanctuary-dome',
          pos: [-5.4, -5.2],
          rotY: 0.55,
          summary: '守護馬偕創校精神與醫療教育使命，於伯利恆星夜中為全校指引穩健前行的方向。',
          url: 'https://mmuboard.mmu.edu.tw/'
        },
        {
          id: 'office-chaplain',
          sign: '校牧室',
          name: '校牧室',
          who: '第一階單位 · 靈性關懷與聖誕主禮',
          style: 'chaplain-arch',
          pos: [5.4, -5.2],
          rotY: -0.55,
          summary: '緊鄰中心馬槽與伯利恆之星，陪伴全校師生在聖誕佳節一同數算恩典、點亮心燈。',
          url: 'https://chaplain.mmu.edu.tw/'
        },
        {
          id: 'office-president',
          sign: '校長室',
          name: '校長室',
          who: '第一階單位 · 校務領航與全人治校',
          style: 'palace-stone',
          pos: [-5.4, 5.2],
          rotY: 2.45,
          summary: '串聯三大學院與行政團隊，秉持「寧願燒盡，不願銹壞」精神帶領馬偕醫學大學迎向新歲。',
          url: 'https://www.mmu.edu.tw/xmdoc/cont?xsmsid=0O268581836718137468'
        }
      ]
    },
    {
      id: 'island-02',
      number: 2,
      excelCell: 'D7',
      gx: -1,
      gz: 0,
      radius: 9.6,
      color: '#38bdf8',
      isCenter: false,
      isCollege: false,
      short: '教務處',
      name: '02 號島｜教務處',
      summary: '位於十字架橫軸西側內環，掌理全校課務、招生、註冊與教學創新，以古猶太經卷典藏拱門樓呈現。',
      buildings: [
        {
          id: 'office-academic',
          sign: '教務處',
          name: '教務處',
          who: '第一階單位 · 課程教學與招生樞紐',
          style: 'scroll-hall',
          pos: [0, -3.6],
          rotY: 0,
          summary: '守望學子求知之路，從入學招生到跨域課綱設計，為每位同學點亮智慧之光。',
          url: 'https://academic.mmu.edu.tw/'
        }
      ]
    },
    {
      id: 'island-03',
      number: 3,
      excelCell: 'F7',
      gx: 1,
      gz: 0,
      radius: 9.6,
      color: '#fb923c',
      isCenter: false,
      isCollege: false,
      short: '學務處',
      name: '03 號島｜學務處',
      summary: '位於十字架橫軸東側內環，守護學生生活輔導、社團、宿舍與品格服務，化作溫暖旅舍庭院石樓。',
      buildings: [
        {
          id: 'office-student',
          sign: '學務處',
          name: '學務處',
          who: '第一階單位 · 學生關懷、宿舍與社團陪伴',
          style: 'courtyard-inn',
          pos: [0, -3.6],
          rotY: 0,
          summary: '在三芝山海與聖誕夜裡張燈守候，陪伴離鄉求學的學子感受如家般的溫暖與支持。',
          url: 'https://studentaffairs.mmu.edu.tw/'
        }
      ]
    },
    {
      id: 'island-04',
      number: 4,
      excelCell: 'C7',
      gx: -2,
      gz: 0,
      radius: 9.8,
      color: '#34d399',
      isCenter: false,
      isCollege: false,
      short: '總務處／環安室',
      name: '04 號島｜總務處 & 環境保護暨職業安全衛生室',
      summary: '十字架橫軸最西端，肩負校園建設、環境永續與師生安全守護，呈現古石工坊與橄欖蓄水池雙建築。',
      buildings: [
        {
          id: 'office-general',
          sign: '總務處',
          name: '總務處',
          who: '第一階單位 · 校園建設、營繕與後勤維運',
          style: 'workshop-stone',
          pos: [-1.8, -3.8],
          rotY: 0.2,
          summary: '默默打造舒適安全的校園空間與設施，是全校師生日常最堅實的後勤靠山。',
          url: 'https://general.mmu.edu.tw/'
        },
        {
          id: 'office-ehs',
          sign: '環安室',
          name: '環境保護暨職業安全衛生室',
          who: '第一階單位 · 實驗安全、健康職場與綠色永續',
          style: 'olive-cistern',
          pos: [-1.8, 3.8],
          rotY: -0.2,
          summary: '守護實驗室安全與生態永續，讓每一份教學與研究都能安心展開。',
          url: 'https://safe.mmu.edu.tw/'
        }
      ]
    },
    {
      id: 'island-05',
      number: 5,
      excelCell: 'G7',
      gx: 2,
      gz: 0,
      radius: 9.6,
      color: '#a78bfa',
      isCenter: false,
      isCollege: false,
      short: '研發處',
      name: '05 號島｜研究發展處',
      summary: '十字架橫軸最東端，象徵眺望東方星象的智慧研究塔，推動醫學研究、產學合作與創新突破。',
      buildings: [
        {
          id: 'office-rd',
          sign: '研發處',
          name: '研發處',
          who: '第一階單位 · 學術研究、產學創新與育成',
          style: 'observatory-tower',
          pos: [1.4, 0],
          rotY: -Math.PI / 2,
          summary: '如東方博士仰望星光追尋真理，支持教師與研究團隊開創醫學健康新里程。',
          url: 'https://research.mmu.edu.tw/'
        }
      ]
    },
    {
      id: 'island-06',
      number: 6,
      excelCell: 'E5',
      gx: 0,
      gz: -2,
      radius: 9.6,
      color: '#2dd4bf',
      isCenter: false,
      isCollege: false,
      short: '國際事務處',
      name: '06 號島｜國際事務處',
      summary: '十字架縱軸最北端，串聯國際醫療見習、海外姊妹校與跨文化交流，化作旅人迎賓長廊拱門樓。',
      buildings: [
        {
          id: 'office-oia',
          sign: '國際事務處',
          name: '國際事務處',
          who: '第一階單位 · 國際合作、境外生照顧與全球移動力',
          style: 'caravan-gate',
          pos: [0, -1.2],
          rotY: 0,
          summary: '連結台灣與世界各國醫療教育夥伴，在聖誕星光下傳遞跨越國界的友誼與祝福。',
          url: 'https://international.mmu.edu.tw/'
        }
      ]
    },
    {
      id: 'island-07',
      number: 7,
      excelCell: 'E6',
      gx: 0,
      gz: -1,
      radius: 9.6,
      color: '#60a5fa',
      isCenter: false,
      isCollege: false,
      short: '圖書資訊處',
      name: '07 號島｜圖書資訊處',
      summary: '位於十字架北側縱軸，匯聚圖書典藏、數位校史與校園網路資訊系統，化作階層石階藏書閣。',
      buildings: [
        {
          id: 'office-lis',
          sign: '圖書資訊處',
          name: '圖書資訊處',
          who: '第一階單位 · 智慧圖書館、校務資訊與資安中樞',
          style: 'library-steps',
          pos: [-3.5, 0],
          rotY: Math.PI / 2,
          summary: '點亮校園知識燈火與數位基礎建設，讓師生隨時隨地擷取豐富醫療文獻資源。',
          url: 'https://www.mmu.edu.tw/xmdoc/cont?xsmsid=0O268672798421593308&sid=0O268704160611186512'
        }
      ]
    },
    {
      id: 'island-08',
      number: 8,
      excelCell: 'E8',
      gx: 0,
      gz: 1,
      radius: 10.2,
      color: '#fbbf24',
      isCenter: false,
      isCollege: false,
      short: '秘書／人事／會計室',
      name: '08 號島｜秘書室 & 人事室 & 會計室',
      summary: '緊鄰 1 號中心島南側，由秘書室、人事室、會計室三座相連的伯利恆市集迴廊暖石屋共同守護校務運作。',
      buildings: [
        {
          id: 'office-secretariat',
          sign: '秘書室',
          name: '秘書室',
          who: '第一階單位 · 校務協調、公共事務與校友聯繫',
          style: 'colonnade-west',
          pos: [-4.3, -2.4],
          rotY: 0.4,
          summary: '細心串聯校內外溝通與公共關係，讓每一份愛校與感恩的心意都精準傳達。',
          url: 'https://secretariat.mmu.edu.tw/'
        },
        {
          id: 'office-hr',
          sign: '人事室',
          name: '人事室',
          who: '第一階單位 · 教職員工招募、福利與人才發展',
          style: 'colonnade-east',
          pos: [4.3, -2.4],
          rotY: -0.4,
          summary: '照顧每一位辛勤付出的師長與行政同仁，凝聚溫暖互助的馬偕大家庭。',
          url: 'https://personnel.mmu.edu.tw/'
        },
        {
          id: 'office-accounting',
          sign: '會計室',
          name: '會計室',
          who: '第一階單位 · 校務預算規劃與財務透明把關',
          style: 'treasury-vault',
          pos: [4.2, 2.8],
          rotY: -2.5,
          summary: '妥善運用每一筆校務資源，支撐教學品質提升與校園永續建設。',
          url: 'https://accounting.mmu.edu.tw/'
        }
      ]
    },
    {
      id: 'island-09',
      number: 9,
      excelCell: 'E9',
      gx: 0,
      gz: 2,
      radius: 11.2,
      color: '#e15b64',
      isCenter: false,
      isCollege: true,
      short: '醫學院（4 系所）',
      name: '09 號島｜醫學院（複合主建築含 4 二階單位）',
      summary: '以單一主殿結合四向放射狀拱門側翼，呈現醫學院下轄醫學系、視光學系、醫學檢驗暨再生醫學學系與生物醫學研究所。',
      buildings: [
        {
          id: 'college-med',
          sign: '醫學院',
          name: '醫學院',
          who: '第一階學院 · 複合主建築涵蓋 4 個二階系所',
          style: 'college-med-complex',
          pos: [0, 0],
          rotY: 0,
          summary: '培育具備仁心與專業素養的臨床醫師與生醫科學家。您可祝福整個醫學院，或點選下方四座側翼系所分別獻上祝福！',
          url: 'https://cmed.mmu.edu.tw/',
          departments: [
            {
              id: 'dept-medicine',
              short: '醫學系',
              name: '醫學系',
              wingOffset: [-4.4, -3.2],
              color: '#f87171',
              desc: '結合基礎醫學、大體老師人文精神與馬偕紀念醫院臨床訓練，培育視病猶親的良醫。',
              url: 'https://medicine.mmu.edu.tw/'
            },
            {
              id: 'dept-optometry',
              short: '視光學系',
              name: '視光學系',
              wingOffset: [4.4, -3.2],
              color: '#38bdf8',
              desc: '專精臨床視光驗配、視覺復健與眼視光科學，守護民眾清晰靈魂之窗。',
              url: 'https://optometry.mmu.edu.tw/'
            },
            {
              id: 'dept-mlsrm',
              short: '醫檢再生學系',
              name: '醫學檢驗暨再生醫學學系',
              wingOffset: [-4.4, 3.2],
              color: '#34d399',
              desc: '融合精準醫學檢驗與幹細胞再生醫學研究，站在診斷與細胞治療最前線。',
              url: 'https://lab-reg-med.mmu.edu.tw/'
            },
            {
              id: 'dept-biomed',
              short: '生醫所',
              name: '生物醫學研究所',
              wingOffset: [4.4, 3.2],
              color: '#c084fc',
              desc: '聚焦轉譯醫學與分子病理探索，將實驗室創新化為臨床治療希望。',
              url: 'https://biomedical.mmu.edu.tw/'
            }
          ]
        }
      ]
    },
    {
      id: 'island-10',
      number: 10,
      excelCell: 'E10',
      gx: 0,
      gz: 3,
      radius: 10.6,
      color: '#f472b6',
      isCenter: false,
      isCollege: true,
      short: '護理學院（護理系）',
      name: '10 號島｜護理學院（複合主建築含護理學系）',
      summary: '以暖白石砌雙層大殿結合提燈中庭翼廊，展現護理學院與護理學系傳承提燈照護、無私奉獻的溫柔光輝。',
      buildings: [
        {
          id: 'college-nursing',
          sign: '護理學院',
          name: '護理學院',
          who: '第一階學院 · 複合主建築涵蓋護理學系',
          style: 'college-nursing-complex',
          pos: [0, 0],
          rotY: 0,
          summary: '以南丁格爾金燈與臨床高擬真照護聞名，在寒冷冬夜裡為病患與家屬帶來最溫柔堅定的力量。',
          url: 'https://cnursing.mmu.edu.tw/',
          departments: [
            {
              id: 'dept-nursing',
              short: '護理學系',
              name: '護理學系',
              wingOffset: [4.0, 0.4],
              color: '#f472b6',
              desc: '兼具學士、碩士與臨床實作培育，培養全人照護與偏鄉衛教護理專業人才。',
              url: 'https://nursing.mmu.edu.tw/'
            }
          ]
        }
      ]
    },
    {
      id: 'island-11',
      number: 11,
      excelCell: 'E11',
      gx: 0,
      gz: 4,
      radius: 11.2,
      color: '#4ade80',
      isCenter: false,
      isCollege: true,
      short: '厚生健康學院（3 系所）',
      name: '11 號島｜厚生健康學院（複合主建築含 3 二階單位）',
      summary: '主殿連接三座療癒溫室階梯翼樓，呈現聽力暨語言治療學系、長期照護研究所與高齡福祉科技研究所。',
      buildings: [
        {
          id: 'college-health',
          sign: '厚生健康學院',
          name: '厚生健康學院',
          who: '第一階學院 · 複合主建築涵蓋 3 個二階系所',
          style: 'college-health-complex',
          pos: [0, 0],
          rotY: 0,
          summary: '秉持「正德、利用、厚生」關懷，結合聽語復健、高齡長照與智慧福祉科技，守護全齡健康生活。',
          url: 'https://chw.mmu.edu.tw/',
          departments: [
            {
              id: 'dept-audslp',
              short: '聽語學系',
              name: '聽力暨語言治療學系',
              wingOffset: [-4.4, -2.8],
              color: '#38bdf8',
              desc: '培育聽力師與語言治療師，協助人們重新聽見世界與自信表達心聲。',
              url: 'https://aud-slp.mmu.edu.tw/'
            },
            {
              id: 'dept-ltc',
              short: '長照所',
              name: '長期照護研究所',
              wingOffset: [4.4, -2.8],
              color: '#4ade80',
              desc: '深耕高齡整合照護政策與社區偏鄉實務，讓長輩在尊嚴與愛中安老。',
              url: 'https://ltc.mmu.edu.tw/'
            },
            {
              id: 'dept-gerontech',
              short: '高齡福祉科技所',
              name: '高齡福祉科技研究所',
              wingOffset: [0, 4.4],
              color: '#fbbf24',
              desc: '整合 AI、感官體驗與人因工程，開發溫暖實用的樂齡輔助科技。',
              url: 'https://gw-tech-sci.mmu.edu.tw/'
            }
          ]
        }
      ]
    },
    {
      id: 'island-12',
      number: 12,
      excelCell: 'E12',
      gx: 0,
      gz: 5,
      radius: 9.8,
      color: '#f59e0b',
      isCenter: false,
      isCollege: false,
      short: '全人教育中心',
      name: '12 號島｜全人教育中心',
      summary: '位於十字架縱軸最南端面對伯利恆星海，以圓頂大講堂與祈禱燈塔柱象徵「天、地、人、心」全人教育根基。',
      buildings: [
        {
          id: 'center-holistic',
          sign: '全人教育中心',
          name: '全人教育中心',
          who: '第一階單位 · 博雅涵養、生命教育與服務學習',
          style: 'holistic-rotunda',
          pos: [0, 1.2],
          rotY: 0,
          summary: '扎根生命品格、人文藝術與跨界對話，如星海燈塔陪伴每位學生長成溫柔而堅定的全人。',
          url: 'https://holistic.mmu.edu.tw/'
        }
      ]
    }
  ],

  bridges: [
    { id: 'B04', from: 'island-04', to: 'island-02', axis: 'x' },
    { id: 'B02', from: 'island-02', to: 'island-01', axis: 'x' },
    { id: 'B03', from: 'island-01', to: 'island-03', axis: 'x' },
    { id: 'B05', from: 'island-03', to: 'island-05', axis: 'x' },
    { id: 'B06', from: 'island-06', to: 'island-07', axis: 'z' },
    { id: 'B07', from: 'island-07', to: 'island-01', axis: 'z' },
    { id: 'B08', from: 'island-01', to: 'island-08', axis: 'z' },
    { id: 'B09', from: 'island-08', to: 'island-09', axis: 'z' },
    { id: 'B10', from: 'island-09', to: 'island-10', axis: 'z' },
    { id: 'B11', from: 'island-10', to: 'island-11', axis: 'z' },
    { id: 'B12', from: 'island-11', to: 'island-12', axis: 'z' }
  ],

  stories: [
    {
      id: 'story-manger',
      key: 'manger',
      icon: '🌟',
      badge: '1 號島中心場景',
      title: '伯利恆降生馬槽與天上星光',
      subtitle: '降生當夜｜樸實、神聖且充滿反差的起點',
      islandId: 'island-01',
      body: '適逢羅馬帝國人口普查，猶太小城伯利恆客店已全數客滿。約瑟與臨盆的馬利亞只能在簡陋的馬廄或洞穴落腳；沒有華麗宮殿或眾人簇擁，馬利亞以布將聖嬰緊緊包裹，輕輕放在餵食牲畜的馬槽裡作為搖籃，上空高懸著照耀全地的伯利恆之星。',
      verse: '「她用布包起來，放在馬槽裡，因為客店裡沒有地方。」',
      verses: [
        {
          ref: '路加福音 2:7',
          text: '就生了頭胎的兒子，用布包起來，放在馬槽裡，因為客店裡沒有地方。'
        },
        {
          ref: '路加福音 2:10-11',
          text: '那天使對他們說：「不要懼怕！我報給你們大喜的信息，是關乎萬民的；因今天在大衛的城裡，為你們生了救主，就是主基督。」'
        },
        {
          ref: '路加福音 2:14',
          text: '在至高之處榮耀歸與神！在地上平安歸與他所喜悅的人！'
        },
        {
          ref: '以賽亞書 9:6',
          text: '因有一嬰孩為我們而生；有一子賜給我們。政權必擔在他的肩頭上；他名稱為「奇妙策士、全能的神、永在的父、和平的君」。'
        },
        {
          ref: '馬太福音 2:10-11',
          text: '他們看見那星，就大大地歡喜；進了房子，看見小孩子和他母親馬利亞，就俯伏拜那小孩子，揭開寶盒，拿黃金、乳香、沒藥為禮物獻給他。'
        },
        {
          ref: '約翰福音 1:14',
          text: '道成了肉身，住在我們中間，充充滿滿地有恩典有真理。我們也見過他的榮光，正是父獨生子的榮光。'
        }
      ]
    },
    {
      id: 'story-jesus',
      key: 'jesus',
      icon: '✨',
      badge: '聖家庭核心｜降生聖嬰',
      title: '聖嬰耶穌（道成肉身的救主）',
      subtitle: '降生於伯利恆馬槽｜以馬內利・神與我們同在',
      islandId: 'island-01',
      body: '道成肉身的聖嬰耶穌，是大衛的後裔、神所應許的救主基督。因當時客店沒有空房，他降生後被母親馬利亞用布包起來、安臥在簡陋馬槽中，成為眾人盼望與平安的源頭。',
      verse: '「因今天在大衛的城裡，為你們生了救主，就是主基督。你們要看見一個嬰孩，包著布，臥在馬槽裡，那就是記號了。」（路加福音 2:11-12）',
      verses: [
        {
          ref: '路加福音 2:11-12',
          text: '因今天在大衛的城裡，為你們生了救主，就是主基督。你們要看見一個嬰孩，包著布，臥在馬槽裡，那就是記號了。'
        },
        {
          ref: '馬太福音 1:21',
          text: '她將要生一個兒子，你要給他起名叫耶穌，因他要將自己的百姓從罪惡裡救出來。'
        }
      ]
    },
    {
      id: 'story-mary',
      key: 'mary',
      icon: '💙',
      badge: '聖家庭核心｜耶穌的母親',
      title: '馬利亞（順服蒙恩的母親）',
      subtitle: '加利利拿撒勒少女｜約瑟之妻、耶穌的母親',
      islandId: 'island-01',
      body: '出身加利利拿撒勒的馬利亞，是敬虔謙卑的女子，受天使加百列報信而蒙神大恩。她順服神的旨意孕育並生下頭胎兒子耶穌，在伯利恆的馬槽旁細心包裹並看顧聖嬰。',
      verse: '「馬利亞說：『我是主的使女，情願照你的話成就在我身上。』」（路加福音 1:38）',
      verses: [
        {
          ref: '路加福音 1:30-31',
          text: '天使對她說：「馬利亞，不要怕！你在神面前已經蒙恩了。你要懷孕生子，可以給他起名叫耶穌。」'
        },
        {
          ref: '路加福音 1:38',
          text: '馬利亞說：「我是主的使女，情願照你的話成就在我身上。」天使就離開她去了。'
        },
        {
          ref: '路加福音 2:7',
          text: '就生了頭胎的兒子，用布包起來，放在馬槽裡，因為客店裡沒有地方。'
        }
      ]
    },
    {
      id: 'story-joseph',
      key: 'joseph',
      icon: '🪵',
      badge: '聖家庭核心｜拿撒勒的義人',
      title: '約瑟（忠信守護的木匠）',
      subtitle: '大衛的子孫｜馬利亞的丈夫與聖嬰守護者',
      islandId: 'island-01',
      body: '來自大衛家族的義人約瑟，是拿撒勒的木匠。他在夢中聽從主的使者指示，迎娶馬利亞並循羅馬人口普查之命帶她回到祖籍伯利恆，一路持燈看守、忠信護衛母子二人。',
      verse: '「約瑟是個義人……約瑟醒了，起來，就遵著主使者的吩咐把妻子娶過來。」（馬太福音 1:19, 24）',
      verses: [
        {
          ref: '馬太福音 1:19-20',
          text: '她丈夫約瑟是個義人，不願意明明地羞辱她……正思念這事的時候，有主的使者向他夢中顯現，說：「大衛的子孫約瑟，不要怕！只管娶過你的妻子馬利亞來。」'
        },
        {
          ref: '馬太福音 1:24',
          text: '約瑟醒了，起來，就遵著主使者的吩咐把妻子娶過來。'
        },
        {
          ref: '路加福音 2:4-5',
          text: '約瑟也從加利利的拿撒勒城上猶太去，到了大衛的城，名叫伯利恆，因他本是大衛一族一家的人，要和他所聘之妻馬利亞一同報名上冊。'
        }
      ]
    },
    {
      id: 'story-angels',
      key: 'angels',
      icon: '👼',
      badge: '空中十字架巡禮',
      title: '伯利恆曠野的天使與天軍',
      subtitle: '降生當夜｜在至高之處榮耀歸與神',
      islandId: 'island-01',
      body: '就在耶穌降生的同一個夜晚，伯利恆城外曠野忽然出現天使與眾多天軍，向在夜間守望的牧羊人顯現榮光、讚美頌唱，宣告大喜的平安信息已臨到地上。他們此刻正沿著 12 座十字架島嶼上空盤旋，將祝福的星塵灑向校園每個角落。',
      verse: '「在至高之處榮耀歸與神！在地上平安歸與他所喜悅的人！」'
    },
    {
      id: 'story-shepherds',
      key: 'shepherds',
      icon: '🐑',
      badge: '十字架石橋朝聖者',
      title: '伯利恆的牧羊人（首批見證者）',
      subtitle: '降生當夜｜社會基層勞動者成為首批見證人',
      islandId: 'island-02',
      body: '在當時社會中地位較低微、辛勤看守羊群的牧羊人，受到天使指引後連夜趕進伯利恆城，成為世上第一批見證者。他們在簡陋住所裡看見約瑟、馬利亞以及正躺在馬槽裡的聖嬰，隨即歡喜地將這奇異見聞傳揚給周遭的鄰人。',
      verse: '「他們急忙去了，就尋見馬利亞和約瑟，又有那嬰孩臥在馬槽裡。」'
    },
    {
      id: 'story-magi',
      key: 'magi',
      icon: '👑',
      badge: '縱軸長程尋星者',
      title: '東方三博士（星象學家的敬拜與獻禮）',
      subtitle: '後續來訪｜循星而來獻上黃金、乳香、沒藥',
      islandId: 'island-09',
      body: '來自東方的星象學家（博士）不遠千里跟隨星光尋訪而至，沿著十字架長道朝 1 號島中心前行。他們向這位年幼的孩童行跪拜大禮，並打開寶盒獻上三樣珍貴禮物——象徵「君王」的黃金、象徵「神性」的乳香，以及象徵「受難」的沒藥。',
      verse: '「他們在東方看見他的星，特來拜他，揭開寶盒，拿黃金、乳香、沒藥為禮物獻給他。」'
    },
    {
      id: 'story-townspeople',
      key: 'townspeople',
      icon: '🏺',
      badge: '十字架路網居民',
      title: '伯利恆返鄉人潮與在地居民',
      subtitle: '時代背景｜因人口普查聚集的小城故事',
      islandId: 'island-08',
      body: '因著帝國人口普查的命令，四面八方的旅人回到伯利恆登記戶籍，大街小巷與石橋上人來人往。當夜幕低垂、油燈亮起，人們彼此問候，見證這座小城即將迎來的永恆奇蹟。',
      verse: '「每一盞油燈點亮，都是對身邊同行者的溫柔守望。」'
    }
  ],

  tourActs: [
    {
      id: 'act-1',
      duration: 9000,
      title: '第一幕｜降生當夜・伯利恆簡陋馬槽',
      caption: '人口普查讓伯利恆客店客滿；馬利亞在簡陋馬廄生下耶穌，用布包裹嬰孩輕放於馬槽中。',
      target: [0, 2.2, 0],
      offset: [9, 8.5, 13.5]
    },
    {
      id: 'act-2',
      duration: 9000,
      title: '第二幕｜同夜榮光・天使報信與牧羊人見證',
      caption: '城外曠野天使與天軍讚美頌唱，指引辛勤的牧羊人連夜踏過石橋進城，成為第一批見證者。',
      target: [-14, 2.4, 0],
      offset: [14, 15, 22]
    },
    {
      id: 'act-3',
      duration: 9000,
      title: '第三幕｜循星而來・東方三博士獻上珍貴禮物',
      caption: '東方星象學家跟隨伯利恆之星沿十字架大道前來跪拜，獻上象徵君王、神性與受難的黃金、乳香與沒藥。',
      target: [0, 2.0, 52],
      offset: [22, 18, 28]
    },
    {
      id: 'act-4',
      duration: 9000,
      title: '第四幕｜十架星海・點亮全校 12 島聖誕祝福',
      caption: '聖光照耀馬偕醫大 12 座十字架島嶼！歡迎點擊任一單位或學院系所，獻上屬於您的聖誕祝福。',
      target: [0, 0, 32],
      offset: [64, 90, 134]
    }
  ],

  tracks: [
    {
      id: 'track-1',
      num: '01',
      src: './no1.mp3',
      title: '不滅的微光',
      styleLabel: '慶典交響流行 × 磅礴人聲合唱',
      concept: '將「焚而不燬」轉化為「不滅的微光與火炬」，描寫跨越重洋的無私守護，迎來滿城樂聲與紅傘歡送的動人奇蹟。',
      lyrics: `[Verse 1]
河口的微風，吹散了迷霧
百年前的誓言，走上無悔的路
不怕風雨肆虐，不怕世人的誤解
寧願燃燒自己，也不願在歲月裡生鏽

[Chorus]
燃燒吧！不滅的微光，照亮這片土地
歡唱吧！跨越世紀的愛，是永恆的奇蹟
醫治傷痛，點亮求知的雙眼
讓生命化作光芒，在慶典裡生生不息！

[Verse 2]
紅傘迎風高舉，樂聲奏響歡欣
曾經的猜忌，如今化作同行的心
山海之間迴盪著清脆的鐘聲
無私的奉獻，寫下最美的永恆

[Bridge]
（音樂放緩，留下宏偉人聲合唱與弦樂）
哪怕歷盡艱辛，也要在此地守望
一顆熾熱的心，成就無限的希望

[Chorus]
燃燒吧！不滅的微光，照亮這片土地
歡唱吧！跨越世紀的愛，是永恆的奇蹟
醫治傷痛，點亮求知的雙眼
讓生命化作光芒，在慶典裡生生不息！`
    },
    {
      id: 'track-2',
      num: '02',
      src: './no2.mp3',
      title: '海風與誓言',
      styleLabel: '凱爾特慶典民謠 × 宏偉巡遊管弦',
      concept: '以輕快說書人的視角，頌揚遠道而來的行者學習在地語言、解開知識的束縛、將孤獨的行腳走成萬人同慶的豐收盛典。',
      lyrics: `[Verse 1]
踏上浪花拍打的岸邊，聽見遠方在呼喚
堅定的腳步向前，不懼病痛與艱難
學著土地的語言，擁抱每一個靈魂
就算曾經被排斥，依然獻出最熱的誠懇

[Chorus]
舉起雙手，為這份大愛歡呼歌唱
循著星光，走過山谷與海洋
寧願燃燒，像火炬照亮四方
永不熄滅，是我們驕傲的徽章！

[Verse 2]
溫暖的燈火裡，流轉著治癒的溫柔
敞開的學堂裡，迎來平等的春秋
曾有過風暴與阻礙，終究化作滿城歡笑
因為愛能勝過一切，讓心與心緊緊依靠

[Bridge]
（哨笛與小提琴輕快交織，推向莊嚴大合唱）
仰望星空的浩瀚，守護大地的蔚藍
緊握彼此的雙手，這份傳承永不間斷

[Chorus]
舉起雙手，為這份大愛歡呼歌唱
循著星光，走過山谷與海洋
寧願燃燒，像火炬照亮四方
永不熄滅，是我們驕傲的徽章！`
    },
    {
      id: 'track-3',
      num: '03',
      src: './no3.mp3',
      title: '跨越世紀的光芒',
      styleLabel: '交響電音流行 × 現代慶典頌歌',
      concept: '將「天、地、人、心」四大素養與永續創新願景轉化為極具現代感的普世宣言，傳遞世代接棒、照亮未來的熱血與榮耀。',
      lyrics: `[Verse 1]
翻開百年的扉頁，聽見心跳的頻率
從海灣走向世界，延續著守護的期許
不在安逸中沉睡，不在歲月裡生鏽
我們選擇燃燒，把青春化作溫柔的雙手

[Chorus]
迎向光！這是屬於我們的慶典
懷抱大愛，在每個需要的瞬間
謙卑而堅定，並肩跨越所有界線
讓不滅的精神，在我們手中再次耀眼！

[Verse 2]
仰望天空的遼闊，記住愛人的初衷
踏實大地的責任，守護永續的星空
傾聽人們的聲音，給出最暖的關懷
凝聚同心的力量，沒有什麼不能跨越的障礙

[Bridge]
（抽離重拍，留下純淨弦樂與空靈人聲和聲）
在這片深愛的土地上，以專業與仁心同行
謙卑前行、追求卓越，點亮下一個黎明

[Chorus]
迎向光！這是屬於我們的慶典
懷抱大愛，在每個需要的瞬間
謙卑而堅定，並肩跨越所有界線
讓不滅的精神，在我們手中再次耀眼！`
    }
  ]
};
