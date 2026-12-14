/* ==========================================================================
   馬偕醫學大學「伯利恆十字架 3D 聖誕互動島」結構化資料庫
   MMU Bethlehem Cross 3D Interactive Christmas Island Data (Schema v1.0)
   ========================================================================== */
window.XMAS_DATA = {
  schemaVersion: '3.0-christmas',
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
      celebrated: 'mmu_xmas_celebrated_12_v1',
      chapelRead: 'mmu_xmas_chapel_read_v3',
      secretRelics: 'mmu_xmas_secret_relics_v3',
      secretClaim: 'mmu_xmas_secret_claim_v3'
    }
  },

  meta: {
    schoolName: '馬偕醫學大學',
    projectName: '伯利恆十字架 3D 聖誕互動島',
    motto: '寧願燒盡，不願銹壞｜哪裡有需要，就往哪裡去',
    officialUrl: 'https://www.mmu.edu.tw/'
  },

  blessings: [
    { id: 'B01', icon: '💪', text: '身體健健康康，讓壓力胖、壓力瘦、黑眼圈全都退去！', theme: '健康元氣與好氣色' },
    { id: 'B02', icon: '📋', text: '教育部計畫、國科會計畫、核銷等各種截止日期前，都能順利完成達標！', theme: '計畫與行政如期達標' },
    { id: 'B03', icon: '⏰', text: '每天能準時打卡上下班，補休有時間休完！', theme: '準時下班與休假平衡' },
    { id: 'B04', icon: '❤️', text: '有溫暖的愛、分享的愛、忍耐的愛來面對工作的人事物', theme: '愛與耐心面對工作' },
    { id: 'B05', icon: '💡', text: '有各樣的智慧-溝通的智慧、規劃的智慧、辦理事情的智慧', theme: '溝通規劃與處事智慧' },
    { id: 'B06', icon: '🤝', text: '有好的同伴、有互補/互相幫助的同事，神隊友讓你上天堂', theme: '同僚互助與神隊友' },
    { id: 'B07', icon: '🚀', text: '面對難關不放棄，勇敢突破完成！', theme: '勇氣與突破難關' },
    { id: 'B08', icon: '🕊️', text: '關心別人、為別人付出之餘、也能好好照顧自己、愛自己', theme: '關愛他人也善待自己' },
    { id: 'B09', icon: '☕', text: '咖啡能從三杯變成一杯，每天睡滿八小時。', theme: '充沛睡眠與舒壓生活' }
  ],

  chapelIsland: {
    id: 'island-chapel',
    gx: -2.15,
    gz: 2.45,
    radius: 10.0,
    color: '#c4b5fd',
    title: '恩典祈禱教堂',
    subtitle: '西南海隅・獨立聖誕靈修聖殿',
    desc: '位於十字架西南側靜謐海域的獨立祈禱教堂，點開即抽取 9 篇聖誕經文與靈修小品，亦可自由預覽並下載專屬靈修祝福卡。'
  },

  secretRelics: [
    {
      id: 'relic-gold',
      name: '黃金寶盒',
      shortName: '黃金',
      icon: '👑',
      color: 0xfacc15,
      islandId: 'island-04',
      offset: [5.6, 4.4]
    },
    {
      id: 'relic-frankincense',
      name: '乳香金爐',
      shortName: '乳香',
      icon: '🕯️',
      color: 0xfb923c,
      islandId: 'island-chapel',
      offset: [5.4, 3.6]
    },
    {
      id: 'relic-myrrh',
      name: '沒藥玉瓶',
      shortName: '沒藥',
      icon: '🏺',
      color: 0xc084fc,
      islandId: 'island-12',
      offset: [-5.2, 4.2]
    }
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
      src: './A_City_Under_Winter_Light.mp3',
      title: '冬光下的城',
      enTitle: 'A City Under Winter Light',
      duration: '2:58',
      styleLabel: '純音樂・冬夜星光氛圍',
      concept: '溫暖而靜謐的冬夜光影配樂，伴隨星光灑落伯利恆城與 12 座十字架島嶼，為祝福巡禮揭開柔和序幕。'
    },
    {
      id: 'track-2',
      num: '02',
      src: './The_Keeper_s_Dawn.mp3',
      title: '守望者的晨曦',
      enTitle: "The Keeper's Dawn",
      duration: '2:52',
      styleLabel: '純音樂・溫暖守望與曙光',
      concept: '柔和展開的純音樂旋律，映照平安夜裡守望羊群與校園的溫柔光亮，緩緩迎接聖誕清晨的希望。'
    },
    {
      id: 'track-3',
      num: '03',
      src: './The_Quiet_Shore.mp3',
      title: '靜謐彼岸',
      enTitle: 'The Quiet Shore',
      duration: '2:48',
      styleLabel: '純音樂・海灣夜曲與沉思',
      concept: '細膩舒緩的純樂器篇章，呼應淡水河口與三芝海風的寧靜夜景，陪伴訪客細細品味每座島嶼的聖誕祝福。'
    }
  ],

  cardVerses: [
    {
      id: 'V01',
      shortRef: '路 2:14',
      ref: '路加福音 2:14',
      text: '在至高之處榮耀歸與神！在地上平安歸與祂所喜悅的人！',
      devotional: '平安的相反是不安，什麼事情令你不安呢？工作上的、家庭上的、關係上的、外在、內在？耶穌為你來到這世上，全能的祂離脆弱很近，全知的祂離孤獨的生命很近，祂理解你的不安、祂要陪伴你的不安，祂要帶你走進最真實的平安。'
    },
    {
      id: 'V02',
      shortRef: '路 2:10-11',
      ref: '路加福音 2:10-11',
      text: '不要懼怕！我報給你們大喜的信息，是關乎萬民的；因今天在大衛的城裡，為你們生了救主，就是主基督。',
      devotional: '曾經讓你有安全感的人事物，也許不在了、發生改變了，讓你感到焦慮、害怕、沒有安全感。耶穌要走進你的害怕、恐懼，告訴你說不要怕，祂了解明白、祂要陪伴你、也要幫助你、給你最深的平安。'
    },
    {
      id: 'V03',
      shortRef: '賽 9:6',
      ref: '以賽亞書 9:6',
      text: '因有一嬰孩為我們而生；有一子賜給我們。祂名稱為「奇妙策士、全能的神、永在的父、和平的君」。',
      devotional: '工作、家庭、生活中，總是希望自己是萬能的，但發現自己智慧有限、能力有限，愛也有限。願你從耶穌得著所需的智慧謀略、脆弱所需的力量幫助、愛人與被愛的能力。'
    },
    {
      id: 'V04',
      shortRef: '太 1:23',
      ref: '馬太福音 1:23',
      text: '必有童女懷孕生子；人要稱祂的名為以馬內利。',
      devotional: '有些事情，也許不知怎麼告訴別人、怕增加別人負擔、或是別人無法了解。「以馬內利」是指耶穌與你同在，祂不只與你同在，甚至經歷過許多酸甜苦辣、悲歡離合、生離死別，祂比任何人都體會你所經歷的，而且要陪伴你一起走過。'
    },
    {
      id: 'V05',
      shortRef: '太 2:10',
      ref: '馬太福音 2:10',
      text: '他們看見那星，就大大地歡喜。',
      devotional: '很久沒有真正的大笑嗎？憂愁煩惱讓你失去喜樂嗎？星星能指引方向，而聖誕節的星星要讓人能找到耶穌、找到平安、找到盼望、找到生命，願今年聖誕節，你能找到耶穌、遇見耶穌，得著你正需要的平安，給你力量盼望，面對眼前的挑戰。'
    },
    {
      id: 'V06',
      shortRef: '約 1:9',
      ref: '約翰福音 1:9',
      text: '那光是真光，照亮一切生在世上的人。',
      devotional: '也許你正在黑暗中，摸不著方向，或是覺得恐懼、孤單。耶穌是光，要帶給你指引、挪去生命中的恐懼與害怕。祂要照亮生命的黑暗面，幫助我們看見問題、軟弱，同時幫助我們勇敢去面對！'
    },
    {
      id: 'V07',
      shortRef: '約 1:14',
      ref: '約翰福音 1:14',
      text: '道成了肉身，住在我們中間，充充滿滿地有恩典有真理。',
      devotional: '你的生命停滯不前嗎？你渴望生命有所改變嗎？這位神不是遙遠的，祂要來到你我生命當中。在祂裡面，你能領受愛與恩典、你能找到真理。在這份恩典真理中，你的生命能不斷成長前進。'
    },
    {
      id: 'V08',
      shortRef: '約 3:16',
      ref: '約翰福音 3:16',
      text: '神愛世人，甚至將祂的獨生子賜給他們，叫一切信祂的，不致滅亡，反得永生。',
      devotional: '你正在尋找一份不改變的愛、無條件的愛嗎？神要給予你這份愛，祂將以最獨特的愛，來愛最獨特的你。同時，即使你有錯誤、軟弱、不完美，祂依然深愛著你，甚至為你承擔該付的代價，要給你永恆的愛、自由的生命。'
    },
    {
      id: 'V09',
      shortRef: '路 1:78-79',
      ref: '路加福音 1:78-79',
      text: '因我們神憐憫的心腸，叫清晨的日光從高天臨到我們，要照亮坐在黑暗中死蔭裡的人，把我們的腳引到平安的路上。',
      devotional: '在黑暗中，可能無助和無力、痛苦和難受，耶穌如光一樣，要給你幫助和陪伴、力量和盼望，祂要在前頭帶領你、在你身邊與你一起走，使你在這路上有真實的平安。'
    }
  ]
};
